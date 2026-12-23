import assert from "node:assert/strict";
import { z } from "zod";
import { frameBudgetPassed, quantile, stats, workBudgetPassed } from "./presentation-timing";
import { statisticalRandom } from "./presentation-sampling";

export const SAMPLE_FIELDS = ["total", "style", "layout", "paint", "script", "firstFrameMs", "commitMs", "frameMs", "firstCommitFrame", "lastCommitFrame"] as const;
const sampleSchema = z.object(Object.fromEntries(SAMPLE_FIELDS.map(key => [key, z.number().nonnegative()])) as Record<typeof SAMPLE_FIELDS[number], z.ZodNumber>);
export type PresentationSample = z.infer<typeof sampleSchema>;
export type MatchedRuns = [PresentationSample[][], PresentationSample[][]];
const matchedSchema = z.tuple([z.array(z.array(sampleSchema).nonempty()).nonempty(), z.array(z.array(sampleSchema).nonempty()).nonempty()]);

export function validateMatchedRuns(input: unknown): MatchedRuns {
  const runs = matchedSchema.parse(input);
  const updates = runs[0][0].length;
  assert.equal(runs[0].length, runs[1].length, "matched run pairs required");
  assert.ok(runs.every(side => side.every(run => run.length === updates)), "every run must retain the same ordered batch positions");
  assert.ok(runs.every(side => side.every(run => run.every(sample =>
    Number.isInteger(sample.firstCommitFrame) && Number.isInteger(sample.lastCommitFrame) && sample.firstCommitFrame <= sample.lastCommitFrame))), "ordered integer mutation frames required");
  return runs;
}

function differences(runs: MatchedRuns) {
  const [baseline, candidate] = runs.map(side => stats(side.flat().map(sample => sample.total)));
  return { baseline, candidate, differences: { p50: candidate.p50 - baseline.p50, p95: candidate.p95 - baseline.p95, p99: candidate.p99 - baseline.p99 } };
}

export function analyzePresentation(input: unknown, resamples = 2000, seed = 20261220, strata?: readonly string[]) {
  const runs = validateMatchedRuns(input);
  assert.ok(Number.isInteger(resamples) && resamples >= 100, "at least 100 resamples required");
  const pairs = runs[0].length, updates = runs[0][0].length;
  const point = differences(runs);
  const worstRepeatedIncrease = Math.max(...Array.from({ length: updates }, (_, i) =>
    quantile(runs[1].map(run => run[i].total), .5) - quantile(runs[0].map(run => run[i].total), .5)));
  const frames = runs.map(side => Object.fromEntries((["firstCommitFrame", "lastCommitFrame"] as const).map(key => [key, stats(side.flat().map(sample => sample[key]))])));
  const framePassed = (["firstCommitFrame", "lastCommitFrame"] as const).every(key =>
    frameBudgetPassed(runs[0].flat().map(sample => sample[key]), runs[1].flat().map(sample => sample[key])));
  const rareFrames = runs[1].flatMap((run, pair) => run.flatMap((sample, batch) => {
    const exceeds = (["firstCommitFrame", "lastCommitFrame"] as const).filter(key => sample[key] > frames[0][key].max);
    return exceeds.length ? [{ pair, batch, first: sample.firstCommitFrame, last: sample.lastCommitFrame, exceeds }] : [];
  }));
  if (strata) assert.ok(strata.length === pairs && strata.every(value => typeof value === "string" && value.length > 0), "one stratum per independent pair required");
  const groups = strata ? [...new Set(strata)].sort().map(name => strata.flatMap((value, i) => value === name ? [i] : []))
    : [Array.from({ length: pairs }, (_, i) => i)];
  const draw = statisticalRandom(seed);
  const estimates = { p50: [] as number[], p95: [] as number[], p99: [] as number[] };
  for (let iteration = 0; iteration < resamples; iteration++) {
    // Both sides use the SAME complete run-pair draw. Never treat batches
    // within a run as independent observations or destroy their pairing.
    // Preserve the declared balance across creation/measurement positions.
    // Recompute pooled quantiles; never average the cells' quantiles.
    const indexes = groups.flatMap(group => Array.from({ length: group.length }, () => group[Math.floor(draw() * group.length)]));
    const sample = runs.map(side => indexes.map(i => side[i])) as MatchedRuns;
    const result = differences(sample).differences;
    for (const key of ["p50", "p95", "p99"] as const) estimates[key].push(result[key]);
  }
  const intervals = Object.fromEntries((["p50", "p95", "p99"] as const).map(key => [key, [quantile(estimates[key], .025), quantile(estimates[key], .975)]]));
  const sufficientEvidence = pairs >= 20 && pairs * updates >= 1000;
  const workPassed = sufficientEvidence && workBudgetPassed(point.differences, worstRepeatedIncrease, pairs * updates);
  const precise = Object.values(intervals).every(interval => interval[1] <= 3);
  return {
    runPairs: pairs, updatesPerRun: updates, samplesPerSide: pairs * updates,
    ...point, worstRepeatedIncrease, frames, rareFrames,
    sufficientEvidence, workBudgetPassed: workPassed, frameBudgetPassed: framePassed,
    uncertainty: { method: strata ? "paired independent-browser percentile bootstrap within creation/measurement-order cells; xorshift32-v1" : "paired whole-run percentile bootstrap; xorshift32-v1", seed, resamples, intervals,
      ...(strata ? { strata: [...strata], cellSizes: groups.map(group => group.length) } : {}) },
    status: !sufficientEvidence ? "insufficient run-pair evidence"
      : !workPassed || !framePassed ? "numerical failure; causal diagnosis required"
      : !precise ? "numerical pass; tail precision unresolved"
      : "supports the budget in this recorded condition",
  };
}

export function analyzePresentationControl(input: unknown, resamples = 2000, seed = 20261220, strata?: readonly string[]) {
  const runs = validateMatchedRuns(input);
  const forward = analyzePresentation(runs, resamples, seed, strata);
  const reverse = analyzePresentation([runs[1], runs[0]], resamples, seed, strata);
  // An identical build appearing faster is also measurement variation.
  const precise = [forward, reverse].every(result =>
    Object.values(result.uncertainty.intervals).every(([low, high]) => low >= -3 && high <= 3));
  return {
    forward, reverse, precise,
    stable: precise && forward.workBudgetPassed && reverse.workBudgetPassed
      && forward.frameBudgetPassed && reverse.frameBudgetPassed,
  };
}

const packedRuns = z.tuple([z.array(z.array(z.array(z.number().nonnegative()))), z.array(z.array(z.array(z.number().nonnegative())))]);
export const presentationArchiveSchema = z.object({
  formatVersion: z.literal(1), sampleFields: z.array(z.string()),
  sources: z.record(z.string(), z.object({
    metadata: z.object({ warmups: z.number().int().nonnegative() }),
    samples: z.record(z.string(), z.object({ values: packedRuns })),
  })),
  analyses: z.record(z.string(), z.object({
    kind: z.string(), cpu: z.number(),
    strata: z.array(z.string()).optional(),
    sources: z.array(z.object({ file: z.string(), runPairs: z.number().int().positive() })).nonempty(),
    baseline: z.object({ p50: z.number(), p95: z.number(), p99: z.number(), max: z.number() }),
    candidate: z.object({ p50: z.number(), p95: z.number(), p99: z.number(), max: z.number() }),
    differences: z.object({ p50: z.number(), p95: z.number(), p99: z.number() }),
    worstSeparateBatchMedianDifference: z.number(),
  })),
});

export function archivedRuns(archive: z.infer<typeof presentationArchiveSchema>, condition: string): MatchedRuns {
  assert.deepEqual(archive.sampleFields, [...SAMPLE_FIELDS], "archive sample columns differ");
  const analysis = archive.analyses[condition];
  assert.ok(analysis, `unknown condition ${condition}`);
  const result: MatchedRuns = [[], []];
  const seen = new Set<string>();
  for (const source of analysis.sources) {
    assert.ok(!seen.has(source.file), "duplicate source would count the same observations twice");
    seen.add(source.file);
    const parts = source.file.split("/");
    assert.equal(parts.length, 2, "source must identify one archived block");
    const [directory, filename] = parts;
    const key = `${analysis.kind}-${analysis.cpu}x`;
    assert.equal(filename, `${key}.samples.json`);
    const block = archive.sources[directory];
    assert.ok(block && block.metadata.warmups >= 3, "settled warmed source required");
    const packed = block.samples[key];
    assert.ok(packed, `missing archived samples ${source.file}`);
    assert.ok(packed.values.every(side => side.length === source.runPairs), "source run count differs");
    const decoded = packed.values.map(side => side.map(run => run.map(values => {
      assert.equal(values.length, SAMPLE_FIELDS.length, "incomplete sample");
      return Object.fromEntries(SAMPLE_FIELDS.map((key, i) => [key, values[i]]));
    })));
    const runs = validateMatchedRuns(decoded);
    result[0].push(...runs[0]); result[1].push(...runs[1]);
  }
  return validateMatchedRuns(result);
}
