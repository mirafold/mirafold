#!/usr/bin/env node
import { readFileSync } from "node:fs";
const versions = JSON.parse(readFileSync(new URL("../server/testing/agent-versions.json", import.meta.url), "utf8"));
const changes = [];
for (const [engine, entry] of Object.entries(versions)) {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(entry.package)}/latest`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${entry.package}: npm HTTP ${response.status}`);
  const { version } = await response.json();
  if (typeof version !== "string") throw new Error(`${entry.package}: npm did not return a version`);
  console.log(`${engine}: recorded ${entry.version}; npm latest ${version}${entry.status ? ` (${entry.status})` : ""}`);
  if (version !== entry.version) changes.push(`${entry.package}: ${entry.version} -> ${version}`);
}
if (changes.length) {
  console.error("Agent releases changed. Run native compatibility checks and inspect contracts before updating the recorded versions:\n" + changes.join("\n"));
  process.exitCode = 1;
}
