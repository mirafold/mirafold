import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { PRESENTATION_SAMPLING_DESIGN, PRESENTATION_SAMPLING_SEED, presentationSchedule } from "./presentation-sampling";
import { PRESENTATION_TIMING_VERSION } from "./presentation-timing";

test("run acceptance replays both sides through the final completion before writing a report", async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "presentation-evidence-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const save = (file: string, value: unknown) => writeFile(path.join(directory, file), JSON.stringify(value));
  const analyze = (...args: string[]) => promisify(execFile)(process.execPath, [
    "--import", "tsx", "scripts/analyze-response-presentation-run.ts", "--directory", directory,
    "--kind", "prose", "--cpu", "4", ...args,
  ]);
  const runs = 20, updates = 50, pairSchedule = presentationSchedule(runs);
  const build = { "/assets/main.js": "1".repeat(64), "/assets/main.css": "2".repeat(64) };
  await save("metadata.json", {
    runs, updates, pairSchedule, warmups: 3, cases: ["prose"], rates: [4], allTraces: true,
    samplingDesign: PRESENTATION_SAMPLING_DESIGN, samplingSeed: PRESENTATION_SAMPLING_SEED,
    timingVersion: PRESENTATION_TIMING_VERSION, builds: [build, build], locksEqual: true,
    diagnostic: false, baselineStylesheet: null,
  });
  const sample = { total: 1, script: 1, style: 0, layout: 0, paint: 0, firstFrameMs: 2,
    commitMs: 1, frameMs: 3, firstCommitFrame: 1, lastCommitFrame: 1 };
  const samples = (count: number) => [0, 1].map(() => pairSchedule.map(() => Array(count).fill(sample)));
  await save("prose-4x.samples.json", samples(updates));
  await save("prose-4x.completions.json", samples(1));
  function trace(pid: number) {
    return Array.from({ length: updates + 1 }, (_, i) => {
      const start = i * 4000;
      return [
        ...["begin", "commit", "frame", "end"].map((name, j) =>
          ({ name: `rp:${name}:${i}`, pid, tid: 1, ph: "R", ts: start + j * 1000 })),
        { name: "FunctionCall", pid, tid: 1, ph: "X", ts: start, dur: 1000 },
      ];
    }).flat();
  }
  const last = "prose-4x-1.run-19.trace.json";
  for (const [pair, order] of pairSchedule.entries()) {
    const rendererPids = [100 + pair * 2, 101 + pair * 2];
    await save(`prose-4x.pair-${pair}.json`, { ...order, pair, browserPid: pair + 1, rendererPids });
    for (const side of [0, 1]) {
      const file = `prose-4x-${side}${pair ? `.run-${pair}` : ""}.trace.json`;
      if (file !== last) await save(file, { traceEvents: trace(rendererPids[side]) });
    }
  }
  await assert.rejects(analyze(), /ENOENT.*prose-4x-1\.run-19\.trace\.json/);
  await save(last, { traceEvents: [{}] });
  await assert.rejects(analyze("--control"), /invalid trace events/);
  await save(last, { traceEvents: trace(138) });
  await assert.rejects(analyze(), /wrong renderer/);
  const events = trace(139);
  await save(last, { traceEvents: events.map(e => e.ts < 4000 ? { ...e, tid: 2 } : e) });
  await assert.rejects(analyze(), /renderer thread changed/);
  await save(last, { traceEvents: [...events.slice(0, -1), { ...events.at(-1), dur: 900 }] });
  await assert.rejects(analyze(), /timing differs .* batch 50/);
  await assert.rejects(access(path.join(directory, "analysis.json")), { code: "ENOENT" });
  await save(last, { traceEvents: events });
  assert.equal(JSON.parse((await analyze()).stdout).passed, true);
});
