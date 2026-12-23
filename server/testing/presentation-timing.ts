import assert from "node:assert/strict";

export type TraceEvent = { name: string; ph: string; ts: number; dur?: number; pid: number; tid: number };
type Interval = [number, number];
function unionLength(intervals: Interval[]): number {
  intervals.sort((a, b) => a[0] - b[0]);
  let total = 0, end = -Infinity;
  for (const [start, finish] of intervals) {
    total += Math.max(0, finish - Math.max(end, start));
    end = Math.max(end, finish);
  }
  return total / 1000;
}
const STYLE = new Set(["UpdateLayoutTree", "RecalculateStyles"]);
const LAYOUT = new Set(["Layout"]);
const PAINT = new Set(["PrePaint", "Paint", "Layerize", "CompositeLayers"]);
export const PRESENTATION_TIMING_VERSION = 2;
// Used only to verify that a retained trace reproduces the historical record
// before deriving version 2. It must never select new measurement totals.
const LEGACY_WORK = new Set(["FunctionCall", "EvaluateScript", "RunMicrotasks", "EventDispatch", ...STYLE, ...LAYOUT, ...PAINT]);

export function traceSamples(events: TraceEvent[], updates: number) {
  return samplesFromTrace(events, updates, false);
}

function samplesFromTrace(events: TraceEvent[], updates: number, legacy: boolean) {
  let previousEnd = -Infinity;
  return Array.from({ length: updates }, (_, i) => {
    const marker = (name: string) => {
      const matches = events.filter(e => e.name === `rp:${name}:${i}`);
      assert.ok(matches.length > 0, `missing rendered batch ${i}: ${name}`);
      assert.equal(matches.length, 1, `duplicate rendered batch marker ${i}: ${name}`);
      const match = matches[0];
      assert.ok(["I", "R"].includes(match.ph) && Number.isFinite(match.ts) && Number.isInteger(match.pid) && Number.isInteger(match.tid), `invalid rendered batch marker ${i}: ${name}`);
      return match;
    };
    const start = marker("begin"), end = marker("end"), commit = marker("commit"), frame = marker("frame");
    assert.ok([end, commit, frame].every(e => e.pid === start.pid && e.tid === start.tid), `rendered batch markers cross renderer threads at ${i}`);
    assert.ok(start.ts <= commit.ts && commit.ts <= end.ts && start.ts <= frame.ts && frame.ts <= end.ts, `invalid batch interval ${i}`);
    // The driver settles each batch before starting the next, including completion.
    assert.ok(start.ts >= previousEnd, `overlapping or out-of-order rendered batch ${i}`);
    previousEnd = end.ts;
    const relevant = events.filter(e => e.ph === "X" && e.dur! > 0 && e.pid === start.pid && e.tid === start.tid && e.ts < end.ts && e.ts + e.dur! > start.ts);
    const clipped = (e: TraceEvent): Interval => [Math.max(start.ts, e.ts), Math.min(end.ts, e.ts + e.dur!)];
    const intervals = (names: Set<string>): Interval[] => relevant.filter(e => names.has(e.name)).map(clipped);
    const style = unionLength(intervals(STYLE)), layout = unionLength(intervals(LAYOUT)), paint = unionLength(intervals(PAINT));
    // Recorded complete scopes include GC, dispatch and hit testing outside
    // JS callbacks. A name whitelist silently lost that work. Union all
    // scopes on this renderer thread; asynchronous waiting has no X scope.
    // These are elapsed durations, not literal CPU time. The historical
    // script field is residual main-thread work, including JS, GC and dispatch.
    const total = unionLength((legacy ? relevant.filter(e => LEGACY_WORK.has(e.name)) : relevant).map(clipped));
    assert.ok(total > 0, `no main-thread work recorded for batch ${i}`);
    return { total, style, layout, paint, script: Math.max(0, total - style - layout - paint), firstFrameMs: (frame.ts - start.ts) / 1000, commitMs: (commit.ts - start.ts) / 1000, frameMs: (end.ts - start.ts) / 1000 };
  });
}

type RecordedSample = ReturnType<typeof traceSamples>[number] & { firstCommitFrame: number; lastCommitFrame: number };

/** Recalculate work from retained traces while preserving the browser's
 * mutation-frame observations. Mismatched traces must never become evidence. */
export function recalculateTraceSamples(events: TraceEvent[], recorded: readonly RecordedSample[]): RecordedSample[] {
  const original = samplesFromTrace(events, recorded.length, true);
  const calculated = traceSamples(events, recorded.length);
  return recorded.map((previous, i) => {
    const next = calculated[i];
    for (const key of ["total", "script", "style", "layout", "paint", "firstFrameMs", "commitMs", "frameMs"] as const) {
      assert.equal(original[i][key], previous[key], `trace differs from recorded batch ${i}: ${key}`);
    }
    return { ...previous, ...next };
  });
}

function sortedSamples(xs: number[]) {
  assert.ok(xs.length > 0 && xs.every(Number.isFinite), "timing samples must be finite and nonempty");
  return [...xs].sort((a, b) => a - b);
}
function sortedQuantile(sorted: number[], p: number) {
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}
export function quantile(xs: number[], p: number) {
  return sortedQuantile(sortedSamples(xs), p);
}
export function stats(xs: number[]) {
  const sorted = sortedSamples(xs);
  return { p50: sortedQuantile(sorted, .5), p95: sortedQuantile(sorted, .95), p99: sortedQuantile(sorted, .99), max: sorted[sorted.length - 1] };
}

export function workBudgetPassed(differences: { p50: number; p95: number; p99: number }, worstRepeatedIncrease: number, samples: number): boolean {
  return samples >= 1000 && Number.isFinite(worstRepeatedIncrease) && worstRepeatedIncrease <= 5 && Object.values(differences).every(x => Number.isFinite(x) && x <= 3);
}

export function frameBudgetPassed(baseline: number[], candidate: number[]): boolean {
  assert.ok(baseline.length === candidate.length && [baseline, candidate].every(xs => xs.every(x => Number.isInteger(x) && x >= 0)), "matched nonnegative frame counts required");
  // A rare extra frame still needs diagnosis; percentile agreement cannot
  // clear an observation beyond the baseline's worst recorded delay.
  return [.5, .95, .99, 1].every(p => quantile(candidate, p) <= quantile(baseline, p));
}
