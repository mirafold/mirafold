import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzePresentation, analyzePresentationControl, archivedRuns, presentationArchiveSchema, SAMPLE_FIELDS, validateMatchedRuns, type MatchedRuns, type PresentationSample } from "./presentation-analysis";
import { presentationSchedule, presentationStrata } from "./presentation-sampling";

const sample = (total: number): PresentationSample => ({ total, script: total, style: 0, layout: 0, paint: 0, firstFrameMs: 16, commitMs: 17, frameMs: 48, firstCommitFrame: 1, lastCommitFrame: 1 });
const paired = (pairs: number, updates: number, delta: (run: number) => number): MatchedRuns => [
  Array.from({ length: pairs }, (_, i) => Array.from({ length: updates }, () => sample(100 + i * 100))),
  Array.from({ length: pairs }, (_, i) => Array.from({ length: updates }, () => sample(100 + i * 100 + delta(i)))),
];

test("uncertainty retains matched runs: common machine variation cannot become a build difference", () => {
  const runs = paired(20, 50, () => 0);
  const first = analyzePresentation(runs, 100);
  assert.deepEqual(first.uncertainty.intervals, { p50: [0, 0], p95: [0, 0], p99: [0, 0] });
  assert.equal(first.workBudgetPassed, true);
  assert.deepEqual(analyzePresentation(runs, 100), first, "saved evidence must reanalyze deterministically");
});

test("identical-build calibration rejects apparent improvements as well as slowdowns", () => {
  assert.equal(analyzePresentationControl(paired(20, 50, () => 0), 100).stable, true);
  for (const difference of [-4, 4]) {
    assert.equal(analyzePresentationControl(paired(20, 50, () => difference), 100).stable, false);
  }
  const rare = paired(20, 50, () => 0);
  rare[0][3][7].lastCommitFrame = 2;
  assert.equal(analyzePresentationControl(rare, 100).stable, false, "an extra baseline frame is still control variation");
  for (const position of [0, 49]) {
    const repeated: MatchedRuns = [0, 1].map(() =>
      Array.from({ length: 20 }, () => Array.from({ length: 50 }, () => sample(100)))) as MatchedRuns;
    for (const run of repeated[1]) run[position] = sample(94);
    const result = analyzePresentationControl(repeated, 100);
    assert.equal(result.forward.workBudgetPassed, true);
    assert.equal(result.reverse.worstRepeatedIncrease, 6);
    assert.equal(result.stable, false, "a repeated batch difference can exceed 5ms while global quantiles match");
  }
});

test("matching control point estimates cannot hide uncertainty beyond the budget", () => {
  const runs = paired(20, 50, () => 0);
  runs[1].reverse();
  const result = analyzePresentationControl(runs, 100);
  assert.equal(result.forward.workBudgetPassed, true);
  assert.equal(result.reverse.workBudgetPassed, true);
  assert.deepEqual(result.forward.differences, { p50: 0, p95: 0, p99: 0 });
  assert.equal(result.precise, false);
  assert.equal(result.stable, false);
});

test("independent-pair resampling preserves balanced creation effects without hiding a build regression", () => {
  const schedule = presentationSchedule(40);
  const strata = presentationStrata(schedule);
  const runs: MatchedRuns = [0, 1].map(build => schedule.map(order =>
    Array.from({ length: 50 }, () => sample(100 + (order.creationFirst === build ? 0 : 10))))) as MatchedRuns;
  const control = analyzePresentationControl(runs, 200, 20261220, strata);
  assert.equal(control.stable, true);
  assert.deepEqual(control.forward.uncertainty.intervals, { p50: [0, 0], p95: [0, 0], p99: [0, 0] });
  assert.deepEqual(control.forward.uncertainty.cellSizes, [10, 10, 10, 10]);
  assert.equal(control.forward.baseline.p50, 110, "pooled median is not the mean of cell medians");
  const unequal: MatchedRuns = [0, 1].map(build => schedule.map(order => {
    const value = order.creationFirst === 1 ? 110 : build === 1 && order.measurementFirst === 1 ? 60 : 10;
    return Array.from({ length: 50 }, () => sample(value));
  })) as MatchedRuns;
  // Averaging cell percentile differences would produce 12.5ms here;
  // the actual pooled median/p95/p99 differences are all zero.
  assert.deepEqual(analyzePresentation(unequal, 200, 20261220, strata).uncertainty.intervals,
    { p50: [0, 0], p95: [0, 0], p99: [0, 0] });
  for (const run of runs[1]) for (const item of run) item.total += 4;
  const regression = analyzePresentation(runs, 200, 20261220, strata);
  assert.equal(regression.workBudgetPassed, false);
  assert.deepEqual(regression.differences, { p50: 4, p95: 4, p99: 4 });
  assert.deepEqual(regression.uncertainty.intervals, { p50: [4, 4], p95: [4, 4], p99: [4, 4] });
  assert.throws(() => analyzePresentation(runs, 100, 20261220, strata.slice(1)), /one stratum per independent pair/);
});

test("whole-run uncertainty does not pretend correlated batches are independent evidence", () => {
  const runs: MatchedRuns = [
    [Array.from({ length: 500 }, () => sample(10)), Array.from({ length: 500 }, () => sample(10))],
    [Array.from({ length: 500 }, () => sample(10)), Array.from({ length: 500 }, () => sample(30))],
  ];
  const result = analyzePresentation(runs, 200);
  // Flattened batch resampling can give the same median interval, but its
  // tails stay at 20. Whole-run draws can select two complete zero-cost runs.
  assert.deepEqual(result.uncertainty.intervals, { p50: [0, 20], p95: [0, 20], p99: [0, 20] });
  assert.equal(result.samplesPerSide, 1000);
  assert.equal(result.sufficientEvidence, false, "1,000 batches from two runs are not twenty independent run pairs");
});

test("stratified uncertainty retains variation between browser pairs and common variation within each pair", () => {
  const strata = presentationStrata(presentationSchedule(40));
  const positions = new Map<string, number>();
  const values = strata.map(cell => {
    const position = positions.get(cell) ?? 0;
    positions.set(cell, position + 1);
    return position;
  });
  const runs: MatchedRuns = [0, 1].map(build => values.map(position =>
    Array.from({ length: 50 }, () => sample(100 + (build ? 9 - position : position) * 20)))) as MatchedRuns;
  const control = analyzePresentationControl(runs, 400, 20261220, strata);
  assert.deepEqual(control.forward.differences, { p50: 0, p95: 0, p99: 0 });
  assert.equal(control.precise, false, "matched point estimates cannot remove between-browser uncertainty");
  const [low, high] = control.forward.uncertainty.intervals.p50;
  assert.ok(low < -3 && high > 3, "resampling must actually vary pairs within every cell");
  const common = analyzePresentation([runs[0], runs[0]], 400, 20261220, strata);
  assert.deepEqual(common.uncertainty.intervals, { p50: [0, 0], p95: [0, 0], p99: [0, 0] },
    "both builds must use the same pair draw even when within-cell variation is large");
});

test("saved-data analysis rejects added work and exposes an isolated extra frame with its source position", () => {
  const slow = analyzePresentation(paired(20, 50, () => 4), 100);
  assert.deepEqual(slow.differences, { p50: 4, p95: 4, p99: 4 });
  assert.equal(slow.workBudgetPassed, false);
  assert.match(slow.status, /numerical failure/);
  const rare = paired(20, 50, () => 0);
  rare[1][11][21].firstCommitFrame = 2;
  rare[1][11][21].lastCommitFrame = 2;
  const result = analyzePresentation(rare, 100);
  assert.equal(result.workBudgetPassed, true);
  assert.equal(result.frameBudgetPassed, false);
  assert.deepEqual(result.rareFrames, [{ pair: 11, batch: 21, first: 2, last: 2, exceeds: ["firstCommitFrame", "lastCommitFrame"] }]);
  assert.match(result.status, /numerical failure/);
});

test("analysis refuses lost runs, batch positions, and non-finite measurements", () => {
  const mismatch = paired(2, 3, () => 0);
  mismatch[1].pop();
  assert.throws(() => validateMatchedRuns(mismatch), /matched run pairs/);
  const shorter = paired(2, 3, () => 0);
  shorter[0][1].pop();
  assert.throws(() => validateMatchedRuns(shorter), /ordered batch positions/);
  const invalid = paired(2, 3, () => 0);
  invalid[0][0][0].total = NaN;
  assert.throws(() => validateMatchedRuns(invalid));
});

test("archive loading preserves column identity and refuses duplicated or incomplete source blocks", () => {
  const values = paired(2, 3, () => 0).map(side => side.map(run => run.map(s => SAMPLE_FIELDS.map(key => s[key]))));
  const archive = presentationArchiveSchema.parse({
    formatVersion: 1, sampleFields: SAMPLE_FIELDS,
    sources: { block: { metadata: { warmups: 3 }, samples: { "prose-1x": { values } } } },
    analyses: { "prose-1": {
      kind: "prose", cpu: 1, sources: [{ file: "block/prose-1x.samples.json", runPairs: 2 }],
      baseline: { p50: 200, p95: 200, p99: 200, max: 200 },
      candidate: { p50: 200, p95: 200, p99: 200, max: 200 },
      differences: { p50: 0, p95: 0, p99: 0 }, worstSeparateBatchMedianDifference: 0,
    } },
  });
  assert.deepEqual(archivedRuns(archive, "prose-1"), paired(2, 3, () => 0));
  const duplicated = structuredClone(archive);
  duplicated.analyses["prose-1"].sources.push(duplicated.analyses["prose-1"].sources[0]);
  assert.throws(() => archivedRuns(duplicated, "prose-1"), /duplicate source/);
  const missing = structuredClone(archive);
  missing.sources.block.samples["prose-1x"].values[1].pop();
  assert.throws(() => archivedRuns(missing, "prose-1"), /run count differs/);
  const columns = structuredClone(archive);
  columns.sampleFields.reverse();
  assert.throws(() => archivedRuns(columns, "prose-1"), /sample columns differ/);
});
