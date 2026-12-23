import assert from "node:assert/strict";
import { test } from "node:test";
import { frameBudgetPassed, recalculateTraceSamples, traceSamples, workBudgetPassed, type TraceEvent } from "./presentation-timing";

const event = (name: string, ts: number, dur?: number, tid = 1): TraceEvent => ({ name, ts, dur, tid, pid: 1, ph: dur === undefined ? "R" : "X" });
const markers = [event("rp:begin:0", 1000), event("rp:commit:0", 2000), event("rp:frame:0", 3000), event("rp:end:0", 9000)];

test("presentation timing counts nested main-thread work once and clips work to the rendered batch", () => {
  const [sample] = traceSamples([
    ...markers,
    event("FunctionCall", 0, 5000),
    event("EventDispatch", 1000, 1000),
    event("UpdateLayoutTree", 2000, 1000),
    event("Layout", 3000, 2000),
    event("Paint", 8000, 3000),
    event("FunctionCall", 1000, 100000, 2),
  ], 1);
  assert.deepEqual(sample, { total: 5, style: 1, layout: 2, paint: 1, script: 1, firstFrameMs: 2, commitMs: 1, frameMs: 8 });
});

test("presentation timing refuses unrendered, empty, or incorrectly ordered batches", () => {
  assert.throws(() => traceSamples(markers.slice(0, 2), 1), /missing rendered batch/);
  assert.throws(() => traceSamples(markers, 1), /no main-thread work/);
  assert.throws(() => traceSamples([...markers, event("FunctionCall", 1000, 1000)], 2), /missing rendered batch 1/);
  assert.throws(() => traceSamples([event("rp:begin:0", 10000), ...markers.slice(1)], 1), /invalid batch interval/);
  const work = event("FunctionCall", 1000, 1000);
  for (let i = 0; i < markers.length; i++) {
    assert.throws(() => traceSamples([...markers, markers[i], work], 1), /duplicate rendered batch marker/);
    for (const change of [{ pid: 2 }, { tid: 2 }]) {
      assert.throws(() => traceSamples([...markers.map((e, j) => j === i ? { ...e, ...change } : e), work], 1), /cross renderer threads/);
    }
    assert.throws(() => traceSamples([...markers.map((e, j) => j === i ? { ...e, ph: "X", dur: 1 } : e), work], 1), /invalid rendered batch marker/);
  }
});

test("timing windows cannot reuse work across batches or completion", () => {
  const batch = (index: number, offset: number) => [
    ...markers.map(e => ({ ...e, name: e.name.replace(/:0$/, `:${index}`), ts: e.ts + offset })),
    event("FunctionCall", 1000 + offset, 1000),
  ];
  const first = batch(0, 10000);
  for (const offset of [0, 10000, 17999]) {
    assert.throws(() => traceSamples([...first, ...batch(1, offset)], 2), /overlapping or out-of-order rendered batch 1/);
  }
  // Trace storage order is immaterial. Adjacent windows may touch.
  const second = batch(1, 18000);
  assert.deepEqual(traceSamples([...second, ...first], 2).map(x => x.total), [1, 1]);
  assert.throws(() => traceSamples([...first, ...second, ...batch(2, 18000)], 3), /overlapping or out-of-order rendered batch 2/);
});

test("presentation timing includes complete renderer work outside callbacks without counting asynchronous waiting or other threads", () => {
  // Hosted traces contained GC, dispatch and hit testing outside callbacks.
  // A name whitelist understated work despite complete marks and frames.
  for (const name of ["MinorGC", "MajorGC", "V8.GC_MC_INCREMENTAL", "FireAnimationFrame", "TimerFire", "HitTest", "FutureRendererScope"]) {
    const [sample] = traceSamples([
      ...markers,
      event("FunctionCall", 1000, 2000),
      event(name, 2000, 2000), // overlaps the callback, extends beyond it
      event(name, 5000, 1000), // independent collection
      event("V8.GC_MC_MARK", 5200, 300), // nested collection, counted once
      event(name, 8000, 4000), // clipped to the batch end
      event(name, 1000, 100000, 2), // another renderer thread
      { ...event(name, 1000, 100000), pid: 2 }, // another process
      { ...event(name, 1000, 100000), ph: "b" }, // asynchronous scope includes waiting
      event(name, 6000, 0),
    ], 1);
    assert.equal(sample.total, 5, name);
    assert.equal(sample.script, 5, name);
  }
});

test("presentation gate rejects insufficient evidence, tail regressions, and repeated spikes", () => {
  const zero = { p50: 0, p95: 0, p99: 0 };
  assert.equal(workBudgetPassed(zero, 0, 999), false);
  assert.equal(workBudgetPassed({ ...zero, p99: 3.01 }, 0, 1000), false);
  assert.equal(workBudgetPassed({ ...zero, p95: 3.01 }, 0, 1000), false);
  assert.equal(workBudgetPassed(zero, 5.01, 1000), false);
  assert.equal(workBudgetPassed({ ...zero, p50: NaN }, 0, 1000), false);
  assert.equal(workBudgetPassed(zero, NaN, 1000), false);
  assert.equal(workBudgetPassed({ p50: 3, p95: 3, p99: 3 }, 5, 1000), true);
  assert.equal(workBudgetPassed({ p50: -10, p95: -5, p99: -2 }, 0, 1000), true);
});

test("trace recalculation preserves observed frames and rejects traces from a different recorded batch", () => {
  const trace = [...markers, event("FunctionCall", 1000, 2000), event("MajorGC", 5000, 2000)];
  const old = { total: 2, script: 2, style: 0, layout: 0, paint: 0, firstFrameMs: 2, commitMs: 1, frameMs: 8, firstCommitFrame: 1, lastCommitFrame: 2 };
  assert.deepEqual(recalculateTraceSamples(trace, [old]), [{ ...old, total: 4, script: 4 }]);
  for (const key of ["total", "script", "style", "layout", "paint", "firstFrameMs", "commitMs", "frameMs"] as const) {
    assert.throws(() => recalculateTraceSamples(trace, [{ ...old, [key]: old[key] + 1 }]), /trace differs/);
  }
  // A new GC interval cannot replace lost original work and still establish
  // that this is the recorded trace. Keep a partial callback so it is nonempty.
  assert.throws(() => recalculateTraceSamples([...markers, event("FunctionCall", 1000, 1000), event("MajorGC", 5000, 2000)], [old]), /trace differs/);
  assert.throws(() => recalculateTraceSamples(trace, [old, old]), /missing rendered batch/);
});

test("presentation frame gate rejects an extra frame even when CPU work is unchanged", () => {
  const baseline = Array(1000).fill(1);
  assert.equal(frameBudgetPassed(baseline, baseline), true);
  assert.equal(frameBudgetPassed(baseline, Array(1000).fill(2)), false);
  assert.equal(frameBudgetPassed(baseline, [...Array(980).fill(1), ...Array(20).fill(2)]), false);
  // The recorded code/table outlier was one update in 1,000. Percentiles
  // alone passed it, despite the no-extra-frame requirement.
  assert.equal(frameBudgetPassed(baseline, [...Array(999).fill(1), 2]), false);
  assert.equal(frameBudgetPassed(baseline, [2, ...Array(999).fill(1)]), false);
  assert.throws(() => frameBudgetPassed([-1], [-1]), /nonnegative/);
});
