import assert from "node:assert/strict";
import { z } from "zod";

export const PRESENTATION_SAMPLING_DESIGN = "independently-launched-browser-pairs-v1";
export const PRESENTATION_SAMPLING_SEED = 20261221;
const side = z.union([z.literal(0), z.literal(1)]);
const orderSchema = z.object({ creationFirst: side, measurementFirst: side });
export type PresentationOrder = z.infer<typeof orderSchema>;
const identitySchema = orderSchema.extend({
  pair: z.number().int().nonnegative(), browserPid: z.number().int().positive(),
  rendererPids: z.tuple([z.number().int().positive(), z.number().int().positive()]),
});
export type PresentationPairIdentity = z.infer<typeof identitySchema>;

// Deterministic statistical draws, never credentials. Preserve xorshift32-v1
// so historical bootstrap calculations remain reproducible.
export function statisticalRandom(seed: number) {
  let state = seed >>> 0;
  assert.ok(Number.isInteger(seed) && state !== 0, "nonzero integer seed required");
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

export function validatePresentationSchedule(input: unknown, pairs: number): PresentationOrder[] {
  const schedule = z.array(orderSchema).parse(input);
  assert.ok(pairs > 0 && pairs % 4 === 0 && schedule.length === pairs, "complete four-cell schedule required");
  for (const creationFirst of [0, 1]) for (const measurementFirst of [0, 1]) {
    assert.equal(schedule.filter(order => order.creationFirst === creationFirst && order.measurementFirst === measurementFirst).length,
      pairs / 4, "creation and measurement order must be balanced independently");
  }
  return schedule;
}

export function presentationSchedule(pairs: number, seed = PRESENTATION_SAMPLING_SEED, diagnostic = false): PresentationOrder[] {
  assert.ok(Number.isInteger(pairs) && pairs > 0, "positive integer run count required");
  // Small lifecycle/completion diagnostics are not acceptance studies. Keep
  // their existing one-run contract without permitting an unbalanced gate.
  if (diagnostic && pairs % 4 !== 0) return presentationSchedule(Math.ceil(pairs / 4) * 4, seed).slice(0, pairs);
  assert.ok(Number.isInteger(pairs) && pairs > 0 && pairs % 4 === 0, "run count must be a positive multiple of four");
  const cells: PresentationOrder[] = [
    { creationFirst: 0, measurementFirst: 0 }, { creationFirst: 0, measurementFirst: 1 },
    { creationFirst: 1, measurementFirst: 0 }, { creationFirst: 1, measurementFirst: 1 },
  ];
  const schedule = Array.from({ length: pairs }, (_, i) => ({ ...cells[i % 4] }));
  const draw = statisticalRandom(seed);
  for (let i = schedule.length - 1; i > 0; i--) {
    const j = Math.floor(draw() * (i + 1));
    [schedule[i], schedule[j]] = [schedule[j], schedule[i]];
  }
  return validatePresentationSchedule(schedule, pairs);
}

export function presentationStrata(schedule: readonly PresentationOrder[]): string[] {
  return schedule.map(order => `${order.creationFirst}:${order.measurementFirst}`);
}

export function validatePresentationSampling(input: unknown): PresentationOrder[] {
  const metadata = z.object({
    samplingDesign: z.literal(PRESENTATION_SAMPLING_DESIGN),
    samplingSeed: z.number().int(), runs: z.number().int().positive(),
    allTraces: z.literal(true), pairSchedule: z.unknown(),
  }).parse(input);
  const schedule = validatePresentationSchedule(metadata.pairSchedule, metadata.runs);
  assert.deepEqual(schedule, presentationSchedule(metadata.runs, metadata.samplingSeed),
    "recorded schedule differs from the declared shuffled assignment");
  return schedule;
}

export function validatePresentationPairs(input: unknown, schedule: readonly PresentationOrder[]): PresentationPairIdentity[] {
  const pairs = z.array(identitySchema).parse(input);
  assert.equal(pairs.length, schedule.length, "every independently launched browser pair must be recorded");
  const processes = pairs.flatMap(pair => [pair.browserPid, ...pair.rendererPids]);
  assert.equal(new Set(processes).size, processes.length, "process identity repeated; independence requires diagnosis");
  pairs.forEach((pair, i) => {
    assert.equal(pair.pair, i, "pair identity/order differs");
    assert.equal(pair.creationFirst, schedule[i].creationFirst, "creation order differs from declaration");
    assert.equal(pair.measurementFirst, schedule[i].measurementFirst, "measurement order differs from declaration");
  });
  return pairs;
}
