// Run against two already-built, isolated checkouts. Timing is browser-local;
// the real production bundle handles every injected wire message normally.
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile, realpath } from "node:fs/promises";
import os from "node:os";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { chromium, type CDPSession, type Page } from "playwright-core";
import { PRESENTATION_TIMING_VERSION, frameBudgetPassed, traceSamples, stats, quantile, workBudgetPassed, type TraceEvent } from "../server/testing/presentation-timing";
import { PRESENTATION_CASES, presentationText, presentationWorkload, type PresentationCase } from "../server/testing/fixtures/response-presentation";

const { values } = parseArgs({ options: {
  baseline: { type: "string" }, candidate: { type: "string" }, out: { type: "string" },
  runs: { type: "string", default: "20" }, warmups: { type: "string", default: "3" },
  updates: { type: "string", default: "50" }, cpu: { type: "string", default: "1,4" },
  diagnostic: { type: "boolean", default: false },
  "all-traces": { type: "boolean", default: false },
  "baseline-stylesheet": { type: "string" },
  cases: { type: "string", default: PRESENTATION_CASES.join(",") },
} });
assert.ok(values.baseline && values.candidate && values.out, "--baseline, --candidate, and --out are required");
const runs = Number(values.runs), warmups = Number(values.warmups), updates = Number(values.updates);
assert.ok(Number.isInteger(runs) && runs > 0 && Number.isInteger(warmups) && warmups >= 0 && Number.isInteger(updates) && updates > 0);
const cases = values.cases!.split(",") as PresentationCase[];
assert.ok(cases.every(x => PRESENTATION_CASES.includes(x)));
const rates = values.cpu!.split(",").map(Number);
assert.ok(rates.every(x => Number.isFinite(x) && x >= 1));
const output = path.resolve(values.out);
await mkdir(output, { recursive: true });
const baselineStylesheet = await (async () => {
  if (!values["baseline-stylesheet"]) return undefined;
  assert.ok(values.diagnostic, "stylesheet substitution is diagnostic only; it cannot certify the product comparison");
  const filename = await realpath(values["baseline-stylesheet"]);
  assert.ok(filename.endsWith(".css") && !filename.split(path.sep).some(part => /(?:^|\.)env(?:\.|$)/i.test(part)), "a non-dotenv CSS file is required");
  const body = await readFile(filename);
  return { path: filename, sha256: createHash("sha256").update(body).digest("hex"), body };
})();

// Raw JavaScript avoids tsx's non-serializable keepNames helpers. The only
// instrumentation is in this isolated browser; nothing ships in the app.
const installProbe = `(() => {
  const Original = window.WebSocket;
  window.WebSocket = class extends Original {
    constructor(...args) {
      super(...args);
      if (!String(args[0]).includes('/ws')) return;
      window.__rpSocket = this;
      this.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.type === 'session_created') window.__rpSession = message;
      });
    }
  };
})()`;

async function setupPage(root: string, token: string, stylesheet?: typeof baselineStylesheet) {
  const harness = await import(pathToFileURL(path.join(root, "server/testing/itest-harness.ts")).href);
  const daemon = await harness.startDaemon({ MIRAFOLD_TOKEN: token }, { built: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(installProbe);
    let interceptedStylesheets = 0;
    if (stylesheet) await context.route("**/assets/*.css", route => {
      interceptedStylesheets++;
      return route.fulfill({ contentType: "text/css", body: stylesheet.body });
    });
    await page.goto(`http://127.0.0.1:${daemon.port}/?token=${token}`);
    if (stylesheet) assert.equal(interceptedStylesheets, 1, "stylesheet diagnostic requires exactly one entry stylesheet");
    await page.locator(".agent-picker-agent", { hasText: "Claude Agent" }).click();
    await page.locator(".prompt-box textarea").waitFor();
    const cdp = await context.newCDPSession(page);
    return { page, context, cdp, daemon, errors };
  } catch (error) {
    await context.close();
    await daemon.stop();
    throw error;
  }
}

async function buildIdentity(root: string) {
  const html = await readFile(path.join(root, "dist/index.html"), "utf8");
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"/]+\.(?:js|css))"/g)].map(match => match[1]);
  assert.ok(assets.some(asset => asset.endsWith(".js")) && assets.some(asset => asset.endsWith(".css")), "built JavaScript and CSS assets required");
  assert.ok(assets.every(asset => !/\/(?:\.env|[^/]+\.env)(?:\.|$)/.test(asset)), "dotenv filenames are excluded from build identity");
  const hashes: Record<string, string> = {};
  for (const asset of assets) hashes[asset] = createHash("sha256").update(await readFile(path.join(root, "dist", asset))).digest("hex");
  return hashes;
}

async function traceRun(page: Page, cdp: CDPSession, kind: PresentationCase, cpu: number) {
  await page.bringToFront();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const workload = presentationWorkload(kind, updates);
  await page.evaluate(`(async () => {
    performance.clearMarks();
    await document.fonts.ready;
    let revision = 0;
    const observer = new MutationObserver(() => revision++);
    observer.observe(document.querySelector('.zone-content'), {subtree: true, childList: true, characterData: true});
    const socket = window.__rpSocket;
    socket.dispatchEvent(new MessageEvent('message', {data: JSON.stringify({...window.__rpSession, resumed: false, replayPending: false})}));
    for (const message of ${JSON.stringify(workload.setup)}) socket.dispatchEvent(new MessageEvent('message', {data: JSON.stringify(message)}));
    // A timer can expire before a large history mounts and starts its fades.
    // Wait for rendered setup and finite motion without suppressing animations.
    let stable = 0, seen = revision;
    const deadline = performance.now() + 10000;
    while (revision === 0 || stable < 3) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const moving = document.getAnimations().some(a =>
        (a.pending || a.playState === 'running') && Number.isFinite(a.effect.getComputedTiming().endTime));
      stable = seen === revision && !moving ? stable + 1 : 0;
      seen = revision;
      if (performance.now() > deadline) throw new Error('setup failed to settle');
    }
    observer.disconnect();
  })()`);
  const trace: TraceEvent[] = [];
  const onData = (event: { value: unknown[] }) => {
    for (const value of event.value) {
      const entry = value as TraceEvent;
      assert.ok(entry && typeof entry.name === "string" && typeof entry.ts === "number", "invalid Chrome trace event");
      trace.push(entry);
    }
  };
  cdp.on("Tracing.dataCollected", onData);
  await cdp.send("Tracing.start", { categories: "devtools.timeline,blink.user_timing", transferMode: "ReportEvents" });
  let summary: { commits: number; completed: boolean; text: string; elements: number; frames: { first: number; last: number }[] };
  try {
    summary = await page.evaluate(`(async () => {
      const batches = [...${JSON.stringify(workload.batches)}, [{type: 'turn_end'}]];
      const zone = document.querySelector('.zone-content');
      if (!zone) throw new Error('output content missing');
      let index = -1, committed = -1, count = 0, revision = 0;
      let frame = 0, startFrame = 0, frameRequest;
      const frames = [];
      const tick = () => { frame++; frameRequest = requestAnimationFrame(tick); };
      frameRequest = requestAnimationFrame(tick);
      const observer = new MutationObserver(() => {
        revision++;
        // Activity ticks are not completion. The completion commit is the
        // mutation that first observes the live-turn affordance removed.
        if (index === batches.length - 1 && document.querySelector('.activity-line')) return;
        if (index >= 0 && committed !== index) {
          committed = index; count++; performance.mark('rp:commit:' + index);
          frames[index] = {first: frame - startFrame, last: frame - startFrame};
        }
        if (index >= 0) frames[index].last = frame - startFrame;
      });
      observer.observe(zone, {subtree: true, childList: true, characterData: true});
      for (let i = 0; i < batches.length; i++) {
        if (i === batches.length - 1) {
          if (!document.querySelector('.activity-line')) throw new Error('completion requires a live turn');
          // Completion can clear shell activity while settled prose keeps
          // its DOM. Observe that real transition outside the output zone.
          observer.disconnect();
          observer.observe(document.body, {subtree: true, childList: true, characterData: true});
        }
        await new Promise(resolve => requestAnimationFrame(resolve));
        index = i;
        startFrame = frame;
        performance.mark('rp:begin:' + i);
        for (const message of batches[i]) window.__rpSocket.dispatchEvent(new MessageEvent('message', {data: JSON.stringify(message)}));
        await new Promise(resolve => requestAnimationFrame(resolve));
        performance.mark('rp:frame:' + i);
        let stable = 0, seen = revision;
        const deadline = performance.now() + 10000;
        while (committed !== i || stable < 2 || (i === batches.length - 1 && document.querySelector('.activity-line'))) {
          await new Promise(resolve => requestAnimationFrame(resolve));
          stable = seen === revision ? stable + 1 : 0;
          seen = revision;
          if (performance.now() > deadline) throw new Error('batch failed to settle: ' + i);
        }
        if (committed !== i) throw new Error('batch did not render: ' + i);
        performance.mark('rp:end:' + i);
        index = -1;
      }
      observer.disconnect();
      cancelAnimationFrame(frameRequest);
      return {commits: count, completed: !document.querySelector('.activity-line'), frames, text: (${presentationText.toString()})(zone), elements: zone.querySelectorAll('*').length};
    })()`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      cdp.once("Tracing.tracingComplete", () => resolve());
      cdp.send("Tracing.end").catch(reject);
    });
    cdp.off("Tracing.dataCollected", onData);
  }
  assert.equal(summary.commits, updates + 1);
  assert.equal(summary.completed, true, "turn completion must render before the trace ends");
  const samples = traceSamples(trace, updates + 1).map((sample, i) => ({...sample, firstCommitFrame: summary.frames[i].first, lastCommitFrame: summary.frames[i].last}));
  return { samples: samples.slice(0, updates), completion: samples[updates], summary, trace };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN ?? "/usr/bin/google-chrome" });
const pages: Awaited<ReturnType<typeof setupPage>>[] = [];
const results: unknown[] = [];
try {
  for (const [i, root] of [values.baseline, values.candidate].entries()) pages.push(await setupPage(path.resolve(root!), `presentation-perf-${i}`, i === 0 ? baselineStylesheet : undefined));
  const metadata = { browser: browser.version(), platform: `${os.platform()} ${os.release()}`, cpu: os.cpus()[0]?.model, runs, warmups, updates, rates, cases, diagnostic: values.diagnostic, allTraces: values["all-traces"], roots: [values.baseline, values.candidate], builds: await Promise.all([values.baseline!, values.candidate!].map(buildIdentity)), lockHash: createHash("sha256").update(await readFile(path.join(values.baseline!, "yarn.lock"))).digest("hex"), locksEqual: (await readFile(path.join(values.baseline!, "yarn.lock"), "utf8")) === (await readFile(path.join(values.candidate!, "yarn.lock"), "utf8")) };
  assert.ok(metadata.locksEqual, "dependency locks differ");
  await writeFile(path.join(output, "metadata.json"), JSON.stringify({ ...metadata, timingVersion: PRESENTATION_TIMING_VERSION, baselineStylesheet: baselineStylesheet ? { path: baselineStylesheet.path, sha256: baselineStylesheet.sha256 } : null }, null, 2), { flag: "wx" });
  for (const cpu of rates) for (const kind of cases) {
    const all: Awaited<ReturnType<typeof traceRun>>["samples"][][] = [[], []];
    const completions: Awaited<ReturnType<typeof traceRun>>["samples"][][] = [[], []];
    for (let run = -warmups; run < runs; run++) {
      const pair: Awaited<ReturnType<typeof traceRun>>[] = [];
      for (const side of (run % 2 === 0 ? [0, 1] : [1, 0])) {
        const p = pages[side];
        if (run === -warmups) {
          await p.page.reload();
          await p.page.waitForFunction(() => {
            const probe = window as Window & { __rpSession?: unknown; __rpSocket?: WebSocket };
            return probe.__rpSession && probe.__rpSocket?.readyState === WebSocket.OPEN;
          });
        }
        const result = await traceRun(p.page, p.cdp, kind, cpu);
        if (run === -warmups) await writeFile(path.join(output, `${kind}-${cpu}x-${side}.first-content.json`), JSON.stringify({ description: "First streaming batch after a page reload and settled fixture setup; warm browser cache, not a cold network load", sample: result.samples[0] }, null, 2));
        pair[side] = result;
        if (run >= 0) {
          all[side].push(result.samples);
          completions[side].push([result.completion]);
        }
        if (run === 0) await writeFile(path.join(output, `${kind}-${cpu}x-${side}.trace.json`), JSON.stringify({ traceEvents: result.trace }));
        if (values["all-traces"] && run > 0) await writeFile(path.join(output, `${kind}-${cpu}x-${side}.run-${run}.trace.json`), JSON.stringify({ traceEvents: result.trace }));
      }
      // The ordinary request intentionally loses its decorative prompt glyph.
      assert.equal(pair[0].summary.text, pair[1].summary.text, "rendered content differs");
      assert.ok(pages.every(p => p.errors.length === 0), pages.flatMap(p => p.errors).join("\n"));
    }
    const totals = all.map(side => side.flat().map(x => x.total));
    const baseline = stats(totals[0]), candidate = stats(totals[1]);
    const differences = { p50: candidate.p50 - baseline.p50, p95: candidate.p95 - baseline.p95, p99: candidate.p99 - baseline.p99 };
    const worstRepeatedIncrease = Math.max(...Array.from({ length: updates }, (_, i) => quantile(all[1].map(r => r[i].total), .5) - quantile(all[0].map(r => r[i].total), .5)));
    const phases = all.map(side => Object.fromEntries((["script", "style", "layout", "paint", "firstFrameMs", "commitMs", "frameMs"] as const).map(key => [key, stats(side.flat().map(x => x[key]))])));
    const frameCounts = all.map(side => ({first: stats(side.flat().map(x => x.firstCommitFrame)), last: stats(side.flat().map(x => x.lastCommitFrame))}));
    const framePassed = (["firstCommitFrame", "lastCommitFrame"] as const).every(key => frameBudgetPassed(all[0].flat().map(x => x[key]), all[1].flat().map(x => x[key])));
    const completionStats = completions.map(side => stats(side.flat().map(sample => sample.total)));
    const completion = {
      samplesPerSide: runs, baseline: completionStats[0], candidate: completionStats[1],
      differences: Object.fromEntries((["p50", "p95", "p99"] as const).map(key => [key, completionStats[1][key] - completionStats[0][key]])),
      frameBudgetPassed: (["firstCommitFrame", "lastCommitFrame"] as const).every(key => frameBudgetPassed(completions[0].flat().map(sample => sample[key]), completions[1].flat().map(sample => sample[key]))),
      diagnosticOnly: true,
      limitation: "One completion per run. These observations do not certify a 1,000-sample tail budget and are never pooled with streaming batches.",
    };
    const result = { kind, cpu, sampleCount: totals[0].length, baseline, candidate, differences, worstRepeatedIncrease, phases, frameCounts, frameBudgetPassed: framePassed, workBudgetPassed: warmups >= 3 && runs >= 20 && workBudgetPassed(differences, worstRepeatedIncrease, totals[0].length), completion };
    if (!values.diagnostic && (!result.workBudgetPassed || !result.frameBudgetPassed)) process.exitCode = 1;
    results.push(result);
    await writeFile(path.join(output, `${kind}-${cpu}x.samples.json`), JSON.stringify(all));
    await writeFile(path.join(output, `${kind}-${cpu}x.completions.json`), JSON.stringify(completions));
    await writeFile(path.join(output, "results.json"), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(result));
  }
} finally {
  for (const p of pages) { await p.context.close(); await p.daemon.stop(); }
  await browser.close();
}
