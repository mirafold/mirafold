import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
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
  const metadata = {
    runs, updates, pairSchedule, warmups: 3, cases: ["prose"], rates: [4], allTraces: true,
    samplingDesign: PRESENTATION_SAMPLING_DESIGN, samplingSeed: PRESENTATION_SAMPLING_SEED,
    timingVersion: PRESENTATION_TIMING_VERSION, builds: [build, { ...build, "/assets/main.css": "3".repeat(64) }], locksEqual: true,
    diagnostic: false, baselineStylesheet: null,
  };
  await save("metadata.json", metadata);
  const sample = { total: 1, script: 1, style: 0, layout: 0, paint: 0, firstFrameMs: 2,
    commitMs: 1, frameMs: 3, firstCommitFrame: 1, lastCommitFrame: 1 };
  const samples = (count: number) => [0, 1].map(() => pairSchedule.map(() => Array(count).fill(sample)));
  await save("prose-4x.samples.json", samples(updates));
  await save("prose-4x.completions.json", samples(1));
  function trace(pid: number, second: boolean, pair = runs - 1) {
    return Array.from({ length: updates + 1 }, (_, i) => {
      const start = ((2 * pair + Number(second)) * (updates + 1) + i) * 4000;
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
      if (file !== last) await save(file, { traceEvents: trace(rendererPids[side], order.measurementFirst !== side, pair) });
    }
  }
  await assert.rejects(analyze(), /ENOENT.*prose-4x-1\.run-19\.trace\.json/);
  await save(last, { traceEvents: [{}] });
  await assert.rejects(analyze(), /invalid trace events/);
  const second = pairSchedule[19].measurementFirst === 0;
  await save(last, { traceEvents: trace(138, second) });
  await assert.rejects(analyze(), /wrong renderer/);
  const events = trace(139, second);
  await save(last, { traceEvents: events.map(e => e.ts < events[0].ts + 4000 ? { ...e, tid: 2 } : e) });
  await assert.rejects(analyze(), /renderer thread changed/);
  await save(last, { traceEvents: [...events.slice(0, -1), { ...events.at(-1), dur: 900 }] });
  await assert.rejects(analyze(), /timing differs .* batch 50/);
  // Starts stay in order, but the second page starts during the first
  // page's completion. Comparing just starts or streaming updates misses it.
  await save(last, { traceEvents: events.map(e => ({ ...e, ts: e.ts + (second ? -2000 : 2000) })) });
  await assert.rejects(analyze(), /measurement order/);
  await save(last, { traceEvents: trace(139, !second) });
  await assert.rejects(analyze(), /measurement order/);
  const other = "prose-4x-0.run-19.trace.json";
  await save(other, { traceEvents: trace(138, second) });
  await assert.rejects(analyze(), /measurement order/);
  await save(other, { traceEvents: trace(138, !second, 18) });
  await save(last, { traceEvents: trace(139, second, 18) });
  await assert.rejects(analyze(), /browser pair order/);
  await save(other, { traceEvents: trace(138, !second) });
  await assert.rejects(access(path.join(directory, "analysis.json")), { code: "ENOENT" });
  await save(last, { traceEvents: events });
  await assert.rejects(analyze("--control"), /control must compare identical/);
  const copy = { "/assets/copy.js": build["/assets/main.js"], "/assets/main.css": build["/assets/main.css"] };
  for (const candidate of [copy, { ...build, ...copy }]) {
    await save("metadata.json", { ...metadata, builds: [build, candidate] });
    await assert.rejects(analyze(), /comparison requires different/);
  }
  await save("metadata.json", metadata);
  assert.equal(JSON.parse((await analyze()).stdout).passed, true);
});

test("completion analysis requires a separate trace for each turn and excludes final streaming work", async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "presentation-turns-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const save = (file: string, value: unknown) => writeFile(path.join(directory, file), JSON.stringify(value));
  const analyze = (...args: string[]) => promisify(execFile)(process.execPath, [
    "--import", "tsx", "scripts/analyze-response-presentation-run.ts", "--directory", directory,
    "--kind", "prose", "--cpu", "1", ...args,
  ]);
  const runs = 20, repeats = 50, pairSchedule = presentationSchedule(runs);
  const build = { "/assets/main.js": "1".repeat(64), "/assets/main.css": "2".repeat(64) };
  await save("metadata.json", {
    runs, updates: 50, completionRepeats: repeats, pairSchedule, warmups: 3, cases: ["prose"], rates: [1], allTraces: true,
    samplingDesign: PRESENTATION_SAMPLING_DESIGN, samplingSeed: PRESENTATION_SAMPLING_SEED,
    timingVersion: PRESENTATION_TIMING_VERSION, builds: [build, build], locksEqual: true,
    diagnostic: false, baselineStylesheet: null,
  });
  const samples = (total: number) => [0, 1].map(() => pairSchedule.map(() => Array(repeats).fill({
    total, script: total, style: 0, layout: 0, paint: 0, firstFrameMs: 2,
    commitMs: 1, frameMs: 12, firstCommitFrame: 1, lastCommitFrame: 1,
  })));
  await save("prose-1x.samples.json", samples(10));
  await save("prose-1x.completions.json", samples(1));
  function turns(pid: number, second: boolean, pair = runs - 1) {
    return Array.from({ length: repeats }, (_, i) => [10, 1].flatMap((work, batch) => {
      const start = (pair * repeats + i) * 60000 + (second ? 30000 : 0) + batch * 15000;
      return [
        ...["begin", "commit", "frame", "end"].map((name, j) =>
          ({ name: `rp:${name}:${batch}`, pid, tid: 1, ph: "R", ts: start + [0, 1000, 2000, 12000][j] })),
        { name: "FunctionCall", pid, tid: 1, ph: "X", ts: start, dur: work * 1000 },
      ];
    }));
  }
  for (const [pair, order] of pairSchedule.entries()) {
    const rendererPids = [100 + pair * 2, 101 + pair * 2];
    await save(`prose-1x.pair-${pair}.json`, { ...order, pair, browserPid: pair + 1, rendererPids });
    for (const side of [0, 1]) {
      await save(`prose-1x-${side}${pair ? `.run-${pair}` : ""}.trace.json`, { turns: turns(rendererPids[side], order.measurementFirst !== side, pair) });
    }
  }
  const last = "prose-1x-1.run-19.trace.json";
  const second = pairSchedule[19].measurementFirst === 0;
  const actual = turns(139, second);
  const control = () => analyze("--completion", "--control");
  await assert.rejects(analyze("--control"), /completion mode must match/);
  await assert.rejects(analyze("--completion"), /comparison requires different/);
  await save(last, { turns: actual.slice(1) });
  await assert.rejects(control(), /missing completion traces/);
  await save(last, { turns: [...actual.slice(0, -1), actual[0]] });
  await assert.rejects(control(), /overlapping or reordered turns/);
  await save(last, { turns: turns(139, !second) });
  await assert.rejects(control(), /measurement order/);
  await save("prose-1x-0.run-19.trace.json", { turns: turns(138, second) });
  await assert.rejects(control(), /measurement order/);
  await save("prose-1x-0.run-19.trace.json", { turns: turns(138, !second, 0) });
  await save(last, { turns: turns(139, second, 0) });
  await assert.rejects(control(), /browser pair order/);
  await save("prose-1x-0.run-19.trace.json", { turns: turns(138, !second) });
  await save(last, { turns: actual });
  const result = JSON.parse((await control()).stdout);
  assert.equal(result.passed, true);
  const { analysis } = JSON.parse(await readFile(path.join(directory, "analysis.json"), "utf8"));
  assert.equal(analysis.forward.baseline.p99, 1);
  assert.equal(analysis.forward.samplesPerSide, 1000);
  assert.equal(analysis.forward.runPairs, 20);
});
