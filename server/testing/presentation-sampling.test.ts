import assert from "node:assert/strict";
import { test } from "node:test";
import { PRESENTATION_SAMPLING_DESIGN, PRESENTATION_SAMPLING_SEED, presentationSchedule, presentationStrata, validatePresentationPairs, validatePresentationSampling, validatePresentationSchedule } from "./presentation-sampling";

test("browser-pair assignments balance creation and measurement order independently and retain one shuffled declaration", () => {
  const schedule = presentationSchedule(40);
  assert.deepEqual(presentationSchedule(40), schedule);
  assert.notDeepEqual(presentationSchedule(40, 20261222), schedule);
  const strata = presentationStrata(schedule);
  for (const cell of ["0:0", "0:1", "1:0", "1:1"]) assert.equal(strata.filter(value => value === cell).length, 10);
  assert.ok(strata.slice(0, 10).some(value => value !== strata[0]), "cells must not be collected as four consecutive blocks");
  assert.throws(() => presentationSchedule(39), /multiple of four/);
  assert.throws(() => validatePresentationSchedule(schedule.slice(1), 40), /complete four-cell/);
  const unbalanced = schedule.map(() => ({ creationFirst: 0, measurementFirst: 1 }));
  assert.throws(() => validatePresentationSchedule(unbalanced, 40), /balanced independently/);
});

test("acceptance requires full trace retention and the declared seeded shuffle", () => {
  const metadata = { samplingDesign: PRESENTATION_SAMPLING_DESIGN, samplingSeed: PRESENTATION_SAMPLING_SEED,
    runs: 40, allTraces: true, pairSchedule: presentationSchedule(40) };
  assert.deepEqual(validatePresentationSampling(metadata), metadata.pairSchedule);
  assert.throws(() => validatePresentationSampling({ ...metadata, allTraces: false }));
  assert.throws(() => validatePresentationSampling({ ...metadata, samplingDesign: undefined }));
  assert.throws(() => validatePresentationSampling({ ...metadata, samplingSeed: 20261222 }), /declared shuffled/);
  const blocked = [...metadata.pairSchedule].sort((a, b) => a.creationFirst - b.creationFirst || a.measurementFirst - b.measurementFirst);
  assert.throws(() => validatePresentationSampling({ ...metadata, pairSchedule: blocked }), /declared shuffled/);
});

test("small diagnostic schedules preserve the one-run completion probe without relaxing acceptance", () => {
  for (const pairs of [1, 3, 39]) {
    const schedule = presentationSchedule(pairs, PRESENTATION_SAMPLING_SEED, true);
    assert.equal(schedule.length, pairs);
    assert.deepEqual(schedule, presentationSchedule(Math.ceil(pairs / 4) * 4).slice(0, pairs));
    assert.throws(() => presentationSchedule(pairs), /multiple of four/);
    assert.throws(() => validatePresentationSampling({ samplingDesign: PRESENTATION_SAMPLING_DESIGN,
      samplingSeed: PRESENTATION_SAMPLING_SEED, runs: pairs, allTraces: true, pairSchedule: schedule }), /complete four-cell/);
  }
  for (const pairs of [0, -1, 1.5, NaN]) assert.throws(() => presentationSchedule(pairs, PRESENTATION_SAMPLING_SEED, true), /positive integer/);
});

test("acceptance requires every declared browser pair and refuses reused process identities or changed assignments", () => {
  const schedule = presentationSchedule(40);
  const pairs = schedule.map((order, pair) => ({ ...order, pair, browserPid: 100 + pair, rendererPids: [200 + pair * 2, 201 + pair * 2] }));
  assert.deepEqual(validatePresentationPairs(pairs, schedule), pairs);
  assert.throws(() => validatePresentationPairs(pairs.slice(1), schedule), /every independently launched/);
  assert.throws(() => validatePresentationPairs(pairs.map(pair => ({ ...pair, browserPid: 100 })), schedule), /process identity repeated/);
  for (const rendererPids of [[200, 200], [200, 202], [201, 100]]) {
    assert.throws(() => validatePresentationPairs([{ ...pairs[0], rendererPids }, ...pairs.slice(1)], schedule), /process identity repeated/);
  }
  for (const key of ["creationFirst", "measurementFirst"] as const) {
    assert.throws(() => validatePresentationPairs(pairs.map((pair, i) => i ? pair : { ...pair, [key]: 1 - pair[key] }), schedule), /order differs/);
  }
  assert.throws(() => validatePresentationPairs([...pairs].reverse(), schedule), /identity\/order/);
});
