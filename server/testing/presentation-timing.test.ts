import assert from "node:assert/strict";
import { test } from "node:test";
import { frameBudgetPassed, traceSamples, workBudgetPassed, type TraceEvent } from "./presentation-timing";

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
