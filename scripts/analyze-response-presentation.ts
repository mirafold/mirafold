import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile, realpath } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { gunzipSync } from "node:zlib";
import { analyzePresentation, archivedRuns, presentationArchiveSchema } from "../server/testing/presentation-analysis";

const { values } = parseArgs({ options: {
  index: { type: "string", default: "docs/response-presentation-measurements.json" },
  out: { type: "string" }, condition: { type: "string" },
} });
function evidencePath(filename: string) {
  const resolved = path.resolve(filename);
  assert.ok(!resolved.split(path.sep).some(part => /(?:^|\.)env(?:\.|$)/i.test(part)), "dotenv paths are never inspected");
  return resolved;
}
const indexPath = evidencePath(await realpath(evidencePath(values.index!)));
const index = JSON.parse(await readFile(indexPath, "utf8"));
assert.equal(index.formatVersion, 1);
assert.equal(path.basename(index.archive), index.archive, "archive must be beside its index");
assert.match(index.archive, /\.json\.gz$/);
const archivePath = evidencePath(path.join(path.dirname(indexPath), index.archive));
const packed = await readFile(evidencePath(await realpath(archivePath)));
assert.equal(packed.length, index.archiveBytes, "archive size differs");
assert.equal(createHash("sha256").update(packed).digest("hex"), index.archiveSha256, "archive checksum differs");
const unpacked = gunzipSync(packed, { maxOutputLength: 10 * 1024 * 1024 });
assert.equal(unpacked.length, index.uncompressedBytes, "uncompressed size differs");
const archive = presentationArchiveSchema.parse(JSON.parse(unpacked.toString("utf8")));
const conditions = values.condition ? [values.condition] : Object.keys(archive.analyses);
const analyses = Object.fromEntries(conditions.map(condition => {
  const result = analyzePresentation(archivedRuns(archive, condition), 2000, 20261220, archive.analyses[condition].strata);
  const original = archive.analyses[condition];
  for (const key of ["baseline", "candidate", "differences"] as const) assert.deepEqual(result[key], original[key], `historical ${condition} ${key} does not reproduce`);
  assert.equal(result.worstRepeatedIncrease, original.worstSeparateBatchMedianDifference);
  return [condition, result];
}));
const report = {
  formatVersion: 1, archiveSha256: index.archiveSha256,
  scope: "Reanalysis of retained streaming samples, not a new benchmark or completion measurement.",
  measurementScope: index.scope ?? null,
  acceptanceNote: "Numerical reproduction only. This command does not validate browser-pair independence or surrounding controls and cannot establish acceptance; fixed-page archives remain descriptive even when their numerical limits pass.",
  uncertaintyNote: "Intervals use this TypeScript implementation's deterministic draws and any per-condition strata in the archive. They are not asserted to reproduce intervals from a different method or draw sequence.",
  frameNote: "Median, p95, p99 AND maximum are checked. A rare extra frame requires diagnosis; it is not automatically attributed to the presentation change.",
  analyses,
};
const json = JSON.stringify(report, null, 2) + "\n";
if (values.out) {
  await writeFile(evidencePath(values.out), json, { flag: "wx" });
  console.log(JSON.stringify({ archiveSha256: index.archiveSha256, conditions: Object.fromEntries(Object.entries(analyses).map(([key, value]) => [key, value.status])) }, null, 2));
} else process.stdout.write(json);
