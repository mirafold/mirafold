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
if (values.control) assert.deepEqual(metadata.builds[0], metadata.builds[1], "a control must compare identical built assets");
const key = `${values.kind}-${cpu}x`;
const runs = validateMatchedRuns(await json(`${key}.samples.json`));
assert.equal(runs[0].length, metadata.runs);
assert.equal(runs[0][0].length, metadata.updates);
const completions = validateMatchedRuns(await json(`${key}.completions.json`));
assert.equal(completions[0].length, metadata.runs);
assert.equal(completions[0][0].length, 1);

// Read one trace at a time. Completion shares the trace but stays out of
// streaming statistics. Mutation-frame counts come from the page observer.
for (const pair of pairs) for (const side of [0, 1]) {
  const run = pair.pair;
  const file = `${key}-${side}${run === 0 ? "" : `.run-${run}`}.trace.json`;
  const events: TraceEvent[] = (await json(file))?.traceEvents;
  assert.ok(Array.isArray(events) && events.every(e => e && typeof e.name === "string"
    && typeof e.ph === "string" && e.ph.length === 1 && Number.isFinite(e.ts)
    && Number.isInteger(e.pid) && Number.isInteger(e.tid)
    && (e.ph !== "X" || (Number.isFinite(e.dur) && e.dur! >= 0))), `invalid trace events in ${file}`);
  const recorded = [...runs[side][run], ...completions[side][run]];
  const markers = events.filter(e => e.name.startsWith("rp:"));
  assert.equal(markers.length, 4 * recorded.length, `incomplete or extra markers in ${file}`);
  assert.ok(markers.every(e => e.pid === pair.rendererPids[side]), `wrong renderer in ${file}`);
  assert.ok(markers.every(e => e.tid === markers[0].tid), `renderer thread changed in ${file}`);
  const replay = traceSamples(events, recorded.length);
  recorded.forEach(({ firstCommitFrame, lastCommitFrame, ...timing }, i) => {
    assert.deepEqual(replay[i], timing, `timing differs in ${file} at batch ${i}`);
  });
}
const strata = presentationStrata(schedule);
const analysis = values.control ? analyzePresentationControl(runs, 2000, 20261220, strata) : analyzePresentation(runs, 2000, 20261220, strata);
const passed = "stable" in analysis ? analysis.stable
  : analysis.workBudgetPassed && analysis.frameBudgetPassed
    && Object.values(analysis.uncertainty.intervals).every(([, high]) => high <= 3);
const report = {
  formatVersion: 1, role: values.control ? "identical-build control" : "build comparison",
  kind: values.kind, cpu, passed, metadata, pairs, analysis,
  completion: "Recorded separately by the driver; completion acceptance is not certified here.",
};
await writeFile(path.join(directory, "analysis.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
console.log(JSON.stringify({ role: report.role, kind: report.kind, cpu, passed }));
if (!passed) process.exitCode = 2;
