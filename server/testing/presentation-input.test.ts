import assert from "node:assert/strict";
import { test } from "node:test";
import { compareInputs, inputSample, inputSchedule, updates, type InputEventTrace } from "./presentation-input";

test("each pair of creation, measurement and input orders occurs exactly once", () => {
  const schedule = inputSchedule();
  assert.equal(schedule.length, 36);
  assert.deepEqual(inputSchedule(), schedule);
  for (const { create, measure, inputs } of schedule) {
    for (const order of [create, measure]) assert.deepEqual([...order].sort(), [0, 1, 2]);
    assert.deepEqual([...inputs].sort(), ["click", "key", "wheel"]);
  }
  for (const [a, b] of [["create", "measure"], ["create", "inputs"], ["measure", "inputs"]] as const) {
    assert.equal(new Set(schedule.map(s => JSON.stringify([s[a], s[b]]))).size, 36);
  }
});

function mark(name: string, ts: number): InputEventTrace {
  return { name: "input:" + name, ts, ph: "I", pid: 10, tid: 11 };
}
const gc = { ...mark("", 54000), name: "MinorGC", ph: "X", dur: 1000 };
function events() {
  const stream = Array.from({ length: updates }, (_, i) => [
    mark("batch:" + i, i * 1000), mark("change:" + i, i * 1000 + 100), mark("frame:" + i, i * 1000 + 300),
  ]).flat();
  return [...stream, mark("dispatch", 50000), mark("commit", 51000), mark("received", 53000),
    mark("effect", 56000), mark("end", 70000)];
}
const key = { ...mark("", 52000), name: "EventTiming", ph: "b", args: { data: { type: "keydown", duration: 12 } } };

test("input durations use the intended event clock, preserving dispatch, removal, response and GC timing", () => {
  const result = inputSample([...events(), key, gc], "key");
  assert.deepEqual(result, { pid: 10, tid: 11, start: 0, end: 70000, spacing: 1,
    removal: 1, onset: 2, received: 3, effect: 6, duration: 12, gcOverlap: true });
  const click = { ...key, args: { data: { type: "click", duration: 11 } } };
  assert.equal(inputSample([...events(), click, { ...gc, tid: 12 }], "click").gcOverlap, false);
  assert.equal(inputSample([...events(), click, { ...gc, ts: 64000 }], "click").duration, 11);
  const wheel = inputSample([...events(), mark("wheel", 52500), { ...gc, ts: 56000 }], "wheel");
  assert.equal(wheel.effect, 6);
  assert.equal(wheel.duration, 3.5);
  assert.equal(wheel.gcOverlap, false);
});

test("incomplete, duplicated or unrelated measurements cannot stand in for a streamed interaction", () => {
  for (const bad of [
    [], [key, key], [{ ...key, pid: 9 }], [{ ...key, ts: 49900 }], [{ ...key, ts: 55000 }],
    [{ ...key, args: { data: { type: "keydown", duration: 0 } } }],
    [{ ...key, args: { data: { type: "keydown", duration: 30 } } }],
  ]) assert.throws(() => inputSample([...events(), ...bad], "key"));
  for (const name of ["batch:49", "frame:12", "change:33", "commit", "received", "effect"]) {
    const incomplete = events().filter(e => e.name !== "input:" + name);
    assert.throws(() => inputSample([...incomplete, key], "key"));
    assert.throws(() => inputSample([...incomplete, key, { ...mark(name, 55000), tid: 15 }], "key"));
  }
  assert.throws(() => inputSample([...events(), key], "click"));
  assert.throws(() => inputSample([...events(), key], "wheel"));
});

test("bootstrap resamples whole browser groups and retains both identical-build and comparison contrasts", () => {
  const result = compareInputs(Array.from({ length: 36 }, (_, i) => [i, i + 2, i + 1]));
  assert.deepEqual(result.medians, [18, 20, 19]);
  assert.deepEqual(result.draftMinusBase.interval, [2, 2]);
  assert.deepEqual(result.twinMinusBase.interval, [1, 1]);
  assert.deepEqual(result.twinMinusDraft.interval, [-1, -1]);
  for (const bad of [[], [[1, 2]], [[1, NaN, 3]]]) assert.throws(() => compareInputs(bad));
});
