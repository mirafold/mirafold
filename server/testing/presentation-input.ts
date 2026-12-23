import assert from "node:assert/strict";
import { statisticalRandom } from "./presentation-sampling";
import { quantile, type TraceEvent } from "./presentation-timing";

export const actions = ["key", "click", "wheel"] as const;
export type InputAction = typeof actions[number];
export type InputEventTrace = TraceEvent & { args?: { data?: { type?: string; duration?: number } } };
export const updates = 50;

// Each combination of two orders occurs once. In particular, first-created
// never implies first-measured, and no action always comes first on a page.
export function inputSchedule() {
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const schedule = orders.flatMap((create, i) => orders.map((measure, j) =>
    ({ create, measure, inputs: orders[(i + j) % orders.length].map(k => actions[k]) })));
  const draw = statisticalRandom(20261222);
  for (let i = schedule.length - 1; i > 0; i--) {
    const j = Math.floor(draw() * (i + 1));
    [schedule[i], schedule[j]] = [schedule[j], schedule[i]];
  }
  return schedule;
}

// Only the trace fields used here are retained. Timing never relies on a
// difference between the browser clock and the Node process clock.
export function inputSample(trace: InputEventTrace[], action: InputAction) {
  function mark(name: string) {
    const entries = trace.filter(e => e.name === "input:" + name);
    assert.equal(entries.length, 1, "expected one marker for " + name);
    const e = entries[0];
    assert.ok((e.ph === "I" || e.ph === "R") && Number.isFinite(e.ts), "invalid input mark");
    return e;
  }
  const { pid, tid, ts: dispatch } = mark("dispatch");
  const same = (e: TraceEvent) => e.pid === pid && e.tid === tid;
  assert.ok(Number.isSafeInteger(pid) && pid > 0 && Number.isSafeInteger(tid) && tid > 0);
  assert.ok(trace.filter(e => e.name.startsWith("input:")).every(same), "input crosses renderer threads");
  const start = mark("batch:0").ts;
  let previous = -Infinity;
  for (let i = 0; i < updates; i++) {
    const batch = mark("batch:" + i).ts, change = mark("change:" + i).ts, frame = mark("frame:" + i).ts;
    assert.ok(previous < batch && batch <= change && change < frame && frame < dispatch, "invalid streamed update " + i);
    previous = frame;
  }
  const commit = mark("commit").ts, received = mark("received").ts, effect = mark("effect").ts, end = mark("end").ts;
  assert.ok(dispatch <= commit && commit < end && dispatch <= received && received <= effect && effect < end,
    "input and removal must finish within this turn");

  // Chrome does not supply EventTiming for a wheel scroll. Keep the earlier
  // turn_end-to-scroll metric and also retain the trusted wheel timestamp.
  let onset: number, finish: number;
  if (action === "wheel") {
    onset = mark("wheel").ts;
    finish = effect;
  } else {
    const type = action === "key" ? "keydown" : "click";
    const events = trace.filter(e => same(e) && e.name === "EventTiming" && e.ph === "b" &&
      e.args?.data?.type === type && e.ts >= dispatch && e.ts < end);
    assert.equal(events.length, 1, "expected exactly one " + type);
    const duration = events[0].args?.data?.duration;
    assert.ok(typeof duration === "number" && Number.isFinite(duration) && duration > 0, "missing input duration");
    onset = events[0].ts;
    finish = onset + 1000 * duration;
  }
  // Wheel timestamps originate in the DOM and can be rounded by Chrome.
  assert.ok(onset >= dispatch - (action === "wheel" ? 100 : 0) && onset <= received + 100 &&
    finish >= received && finish <= end, "input timing outside observation");
  const gc = trace.filter(e => same(e) && (e.name === "MajorGC" || e.name === "MinorGC") &&
    e.ph === "X" && e.ts < finish && e.ts + (e.dur ?? 0) > onset);
  return {
    pid, tid, start, end,
    spacing: (dispatch - mark("batch:" + (updates - 1)).ts) / 1000,
    removal: (commit - dispatch) / 1000, onset: (onset - dispatch) / 1000,
    received: (received - dispatch) / 1000, effect: (effect - dispatch) / 1000,
    duration: (finish - onset) / 1000, gcOverlap: gc.length > 0,
  };
}

// One draw is a whole matched browser, including both draft copies.
// Intervals describe median differences only. No pass/fail or p99 estimate.
export function compareInputs(rows: number[][]) {
  assert.ok(rows.length > 0 && rows.every(r => r.length === 3 && r.every(x => Number.isFinite(x) && x >= 0)));
  const medians = (group: number[][]) => [0, 1, 2].map(i => quantile(group.map(r => r[i]), 0.5));
  const observed = medians(rows);
  const draw = statisticalRandom(20261222);
  const samples = Array.from({ length: 5000 }, () => medians(rows.map(() => rows[Math.floor(draw() * rows.length)])));
  function contrast(a: number, b: number) {
    const deltas = samples.map(s => s[a] - s[b]);
    return { difference: observed[a] - observed[b], interval: [quantile(deltas, .025), quantile(deltas, .975)] };
  }
  return { medians: observed, draftMinusBase: contrast(1, 0), twinMinusBase: contrast(2, 0), twinMinusDraft: contrast(2, 1) };
}
