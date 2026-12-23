// Derive corrected work totals from every retained trace. Originals stay intact.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { validateMatchedRuns } from "../server/testing/presentation-analysis";
import { PRESENTATION_TIMING_VERSION, recalculateTraceSamples, type TraceEvent } from "../server/testing/presentation-timing";
import { PRESENTATION_CASES } from "../server/testing/fixtures/response-presentation";

const { values } = parseArgs({ options: {
  directory: { type: "string" }, out: { type: "string" }, kind: { type: "string" }, cpu: { type: "string" },
} });
assert.ok(values.directory && values.out && values.kind && values.cpu, "--directory, --out, --kind and --cpu are required");
assert.ok((PRESENTATION_CASES as readonly string[]).includes(values.kind));
const cpu = Number(values.cpu);
assert.ok(Number.isFinite(cpu) && cpu >= 1);
function evidencePath(filename: string) {
  const resolved = path.resolve(filename);
  assert.ok(!resolved.split(path.sep).some(part => /(?:^|\.)env(?:\.|$)/i.test(part)), "dotenv paths are never inspected");
  return resolved;
}
const directory = evidencePath(await realpath(evidencePath(values.directory)));
const requestedOutput = evidencePath(values.out);
const output = path.join(evidencePath(await realpath(evidencePath(path.dirname(requestedOutput)))), path.basename(requestedOutput));
const hashes: Record<string, string> = {};
async function json(filename: string) {
  const resolved = evidencePath(await realpath(evidencePath(path.join(directory, filename))));
  assert.equal(path.dirname(resolved), directory, "evidence files must remain in the source directory");
  const bytes = await readFile(resolved);
  hashes[filename] = createHash("sha256").update(bytes).digest("hex");
  return JSON.parse(bytes.toString("utf8"));
}
const metadata = await json("metadata.json");
assert.equal(metadata.timingVersion ?? 1, 1, "only legacy totals require recalculation");
assert.equal(metadata.allTraces, true, "every measured trace is required");
assert.deepEqual(metadata.cases, [values.kind]);
assert.deepEqual(metadata.rates, [cpu]);
const key = `${values.kind}-${cpu}x`;
const samples = validateMatchedRuns(await json(`${key}.samples.json`));
const completions = validateMatchedRuns(await json(`${key}.completions.json`));
assert.equal(samples[0].length, metadata.runs);
assert.equal(samples[0][0].length, metadata.updates);
assert.equal(completions[0].length, metadata.runs);
assert.equal(completions[0][0].length, 1);
for (const side of [0, 1]) for (let run = 0; run < metadata.runs; run++) {
  const filename = `${key}-${side}${run === 0 ? "" : `.run-${run}`}.trace.json`;
  const trace = await json(filename);
  assert.ok(Array.isArray(trace.traceEvents), `missing events in ${filename}`);
  const corrected = recalculateTraceSamples(trace.traceEvents as TraceEvent[], [...samples[side][run], ...completions[side][run]]);
  samples[side][run] = corrected.slice(0, metadata.updates);
  completions[side][run] = corrected.slice(metadata.updates);
}
// A new directory and exclusive writes prevent overwriting original evidence.
await mkdir(output);
const recalculation = { source: directory, sourceTimingVersion: 1, timingVersion: PRESENTATION_TIMING_VERSION, sourceHashes: hashes,
  note: "Work recalculated from all traces; recorded mutation-frame counts preserved. First-content warmup measurements were not recalculated because their traces were not retained." };
for (const [name, value] of Object.entries({
  "metadata.json": { ...metadata, timingVersion: PRESENTATION_TIMING_VERSION, recalculation },
  [`${key}.samples.json`]: samples,
  [`${key}.completions.json`]: completions,
})) await writeFile(path.join(output, name), JSON.stringify(value) + "\n", { flag: "wx" });
console.log(JSON.stringify({ directory: output, runPairs: metadata.runs, streamingObservations: metadata.runs * metadata.updates * 2, completionObservations: metadata.runs * 2, timingVersion: PRESENTATION_TIMING_VERSION }));
