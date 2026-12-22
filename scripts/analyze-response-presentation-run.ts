// Analyze one completed benchmark without treating an imprecise control as a pass.
import assert from "node:assert/strict";
import { lstat, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { analyzePresentation, analyzePresentationControl, validateMatchedRuns } from "../server/testing/presentation-analysis";
import { PRESENTATION_CASES } from "../server/testing/fixtures/response-presentation";
import { PRESENTATION_TIMING_VERSION, traceSamples, type TraceEvent } from "../server/testing/presentation-timing";
import { PRESENTATION_SAMPLING_DESIGN, presentationStrata, validatePresentationPairs, validatePresentationSampling } from "../server/testing/presentation-sampling";

const { values } = parseArgs({ options: {
  directory: { type: "string" }, kind: { type: "string" }, cpu: { type: "string" },
  control: { type: "boolean", default: false },
  completion: { type: "boolean", default: false },
} });
assert.ok(values.directory && values.kind && values.cpu, "--directory, --kind and --cpu are required");
assert.ok((PRESENTATION_CASES as readonly string[]).includes(values.kind));
const cpu = Number(values.cpu);
assert.ok(Number.isFinite(cpu) && cpu >= 1);
function evidencePath(filename: string) {
  const resolved = path.resolve(filename);
  assert.ok(!resolved.split(path.sep).some(part => /(?:^|\.)env(?:\.|$)/i.test(part)), "dotenv paths are never inspected");
  return resolved;
}
const directory = evidencePath(await realpath(evidencePath(values.directory)));
async function json(filename: string) {
  const file = evidencePath(path.join(directory, filename));
  assert.ok((await lstat(file)).isFile(), `expected a regular evidence file: ${filename}`);
  return JSON.parse(await readFile(file, "utf8"));
}
const metadata = await json("metadata.json");
assert.equal(metadata.timingVersion, PRESENTATION_TIMING_VERSION, "legacy totals omit renderer work outside named callbacks; recalculate retained traces before classifying this run");
assert.equal(metadata.samplingDesign, PRESENTATION_SAMPLING_DESIGN, "fixed-page repetitions do not establish variation between browser instances; descriptive analysis only");
const schedule = validatePresentationSampling(metadata);
const pairs = validatePresentationPairs(await Promise.all(schedule.map((_, i) => json(`${values.kind}-${cpu}x.pair-${i}.json`))), schedule);
assert.deepEqual(metadata.cases, [values.kind], "one workload per environment check required");
assert.deepEqual(metadata.rates, [cpu], "one CPU rate per environment check required");
assert.ok(metadata.warmups >= 3 && metadata.locksEqual === true && metadata.diagnostic === false);
assert.ok(metadata.baselineStylesheet === null, "exact built assets required");
assert.ok(Array.isArray(metadata.builds) && metadata.builds.length === 2);
for (const build of metadata.builds) {
  const entries = Object.entries(build);
  assert.ok(entries.some(([key]) => key.endsWith(".js")) && entries.some(([key]) => key.endsWith(".css")));
  assert.ok(entries.every(([key, value]) => /^\/assets\/[^/]+\.(js|css)$/.test(key) && typeof value === "string" && /^[0-9a-f]{64}$/.test(value)));
}
const [baseline, candidate] = metadata.builds;
if (values.control) {
  assert.deepEqual(baseline, candidate, "a control must compare identical built assets");
} else {
  // Renaming or duplicating assets does not change their content.
  assert.notDeepEqual(new Set(Object.values(baseline)), new Set(Object.values(candidate)),
    "a comparison requires different built content");
}
const key = `${values.kind}-${cpu}x`;
assert.equal(values.completion, metadata.completionRepeats !== undefined, "completion mode must match the recorded study");
const repeats: number = values.completion ? metadata.completionRepeats : 1;
if (values.completion) {
  assert.ok(Number.isSafeInteger(repeats) && repeats >= 2 && metadata.updates === 50, "fifty input updates and repeated turns required");
}
const streaming = validateMatchedRuns(await json(`${key}.samples.json`));
assert.equal(streaming[0].length, metadata.runs);
assert.equal(streaming[0][0].length, values.completion ? repeats : metadata.updates);
const completions = validateMatchedRuns(await json(`${key}.completions.json`));
assert.equal(completions[0].length, metadata.runs);
assert.equal(completions[0][0].length, repeats);

function verifyTrace(file: string, events: TraceEvent[], pid: number, recorded: typeof streaming[number][number]) {
  assert.ok(Array.isArray(events) && events.every(e => e && typeof e.name === "string"
    && typeof e.ph === "string" && e.ph.length === 1 && Number.isFinite(e.ts)
    && Number.isInteger(e.pid) && Number.isInteger(e.tid)
    && (e.ph !== "X" || (Number.isFinite(e.dur) && e.dur! >= 0))), `invalid trace events in ${file}`);
  const markers = events.filter(e => e.name.startsWith("rp:"));
  assert.equal(markers.length, 4 * recorded.length, `incomplete or extra markers in ${file}`);
  assert.ok(markers.every(e => e.pid === pid), `wrong renderer in ${file}`);
  assert.ok(markers.every(e => e.tid === markers[0].tid), `renderer thread changed in ${file}`);
  const replay = traceSamples(events, recorded.length);
  recorded.forEach(({ firstCommitFrame, lastCommitFrame, ...timing }, i) => {
    assert.deepEqual(replay[i], timing, `timing differs in ${file} at batch ${i}`);
  });
  return { begin: markers.find(e => e.name === "rp:begin:0")!.ts,
    end: markers.find(e => e.name === `rp:end:${recorded.length - 1}`)!.ts, thread: markers[0].tid };
}

// Each completion has its own trace, including a distinct last streaming
// update. Replay both but never pool them or count repetitions as browsers.
let previousPairEnd = -Infinity;
for (const pair of pairs) {
  const windows: ReturnType<typeof verifyTrace>[][] = [[], []];
  for (const side of [0, 1]) {
    const run = pair.pair;
    const file = `${key}-${side}${run === 0 ? "" : `.run-${run}`}.trace.json`;
    const trace = await json(file);
    const batches = streaming[side][run], ends = completions[side][run];
    if (!values.completion) {
      windows[side].push(verifyTrace(file, trace?.traceEvents, pair.rendererPids[side], [...batches, ...ends]));
      continue;
    }
    assert.ok(Array.isArray(trace?.turns) && trace.turns.length === repeats, `missing completion traces in ${file}`);
    let previous: ReturnType<typeof verifyTrace> | undefined;
    for (let i = 0; i < repeats; i++) {
      const current = verifyTrace(`${file} turn ${i}`, trace.turns[i], pair.rendererPids[side], [batches[i], ends[i]]);
      assert.ok(!previous || (current.thread === previous.thread && current.begin >= previous.end),
        `overlapping or reordered turns or changed thread in ${file}`);
      windows[side].push(current);
      previous = current;
    }
  }
  // One block runs serially on one host. Chrome's trace clock spans the
  // two renderers and successive browser launches within this block.
  const first = windows[pair.measurementFirst], second = windows[1 - pair.measurementFirst];
  for (let i = 0; i < repeats; i++) {
    assert.ok(first[i].end <= second[i].begin && (i === 0 || second[i - 1].end <= first[i].begin),
      `measurement order differs from declaration at pair ${pair.pair}, turn ${i}`);
  }
  assert.ok(previousPairEnd <= first[0].begin, `browser pair order differs from declaration at pair ${pair.pair}`);
  previousPairEnd = second[repeats - 1].end;
}
const strata = presentationStrata(schedule);
const runs = values.completion ? completions : streaming;
const analysis = values.control ? analyzePresentationControl(runs, 2000, 20261220, strata) : analyzePresentation(runs, 2000, 20261220, strata);
const passed = "stable" in analysis ? analysis.stable
  : analysis.workBudgetPassed && analysis.frameBudgetPassed
    && Object.values(analysis.uncertainty.intervals).every(([, high]) => high <= 3);
const report = {
  formatVersion: 1, role: values.control ? "identical-build control" : "build comparison",
  kind: values.kind, cpu, passed, metadata, pairs, analysis,
  completion: values.completion ? "Completion only after a settled prefix and final live update. Resampled by browser pair."
    : "Recorded separately by the driver; completion acceptance is not certified here.",
};
await writeFile(path.join(directory, "analysis.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
console.log(JSON.stringify({ role: report.role, kind: report.kind, cpu, passed }));
if (!passed) process.exitCode = 2;
