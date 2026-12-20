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
const SCRIPT = new Set(["FunctionCall", "EvaluateScript", "RunMicrotasks", "EventDispatch"]);
const STYLE = new Set(["UpdateLayoutTree", "RecalculateStyles"]);
const LAYOUT = new Set(["Layout"]);
const PAINT = new Set(["PrePaint", "Paint", "Layerize", "CompositeLayers"]);
const WORK = new Set([...SCRIPT, ...STYLE, ...LAYOUT, ...PAINT]);

export function traceSamples(events: TraceEvent[], updates: number) {
  return Array.from({ length: updates }, (_, i) => {
    const start = events.find(e => e.name === `rp:begin:${i}`);
    const end = events.find(e => e.name === `rp:end:${i}`);
    const commit = events.find(e => e.name === `rp:commit:${i}`);
    const frame = events.find(e => e.name === `rp:frame:${i}`);
    assert.ok(start && end && commit && frame, `missing rendered batch ${i}`);
    assert.ok(start.ts <= commit.ts && commit.ts <= end.ts && start.ts <= frame.ts && frame.ts <= end.ts, `invalid batch interval ${i}`);
    const relevant = events.filter(e => e.ph === "X" && e.dur && e.pid === start.pid && e.tid === start.tid && e.ts < end.ts && e.ts + e.dur > start.ts);
    const intervals = (names: Set<string>): Interval[] => relevant.filter(e => names.has(e.name)).map(e => [Math.max(start.ts, e.ts), Math.min(end.ts, e.ts + e.dur!)]);
    const style = unionLength(intervals(STYLE)), layout = unionLength(intervals(LAYOUT)), paint = unionLength(intervals(PAINT));
    // Union removes nested trace-event overlap, including forced layout in JS.
    const total = unionLength(intervals(WORK));
    assert.ok(total > 0, `no main-thread work recorded for batch ${i}`);
    return { total, style, layout, paint, script: Math.max(0, total - style - layout - paint), firstFrameMs: (frame.ts - start.ts) / 1000, commitMs: (commit.ts - start.ts) / 1000, frameMs: (end.ts - start.ts) / 1000 };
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
