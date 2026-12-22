// Independent, opt-in input diagnostic. Never writes acceptance-study files.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
import { presentationText, presentationWorkload } from "../server/testing/fixtures/response-presentation";
import { buildIdentity, setupBuiltPresentationPage } from "../server/testing/presentation-page";
import { actions, compareInputs, inputSample, inputSchedule, updates, type InputAction, type InputEventTrace } from "../server/testing/presentation-input";

const [baseline, draft, output, kind, option] = process.argv.slice(2);
assert.ok(baseline && draft && output && (kind === "long-row" || kind === "code-table") && (!option || option === "--smoke"),
  "expected baseline, draft, output directory, long-row|code-table and optional --smoke");
const schedule = inputSchedule().slice(0, option ? 1 : undefined);
const workload = presentationWorkload(kind, updates);
const roots = [baseline, draft, draft].map(root => path.resolve(root));
const builds = await Promise.all(roots.map(buildIdentity));
assert.deepEqual(builds[1], builds[2]);
assert.notDeepEqual(Object.values(builds[0]).sort(), Object.values(builds[1]).sort(), "expected distinct builds");
assert.ok((await readFile(path.join(baseline, "yarn.lock"))).equals(await readFile(path.join(draft, "yarn.lock"))));
const save = (file: string, data: unknown) => writeFile(path.join(output, file + ".json"), JSON.stringify(data), { flag: "wx" });
type Target = Awaited<ReturnType<typeof setupBuiltPresentationPage>>;

async function stream({ page, cdp, errors }: Target, action: InputAction | "warmup") {
  await page.bringToFront();
  const box = await page.locator(".sb-settings").boundingBox();
  assert.ok(box);
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  if (action === "key") await page.locator(".prompt-box textarea").focus();
  if (action === "click") await page.mouse.move(x, y);
  else await page.mouse.move(450, 400);

  const trace: InputEventTrace[] = [];
  const collect = ({ value }: { value: unknown[] }) => {
    for (const event of value) {
      const e = event as InputEventTrace;
      assert.ok(e && typeof e.name === "string" && Number.isFinite(e.ts));
      const type = e.args?.data?.type;
      if (e.name.startsWith("input:") || e.name === "MinorGC" || e.name === "MajorGC" ||
          (e.name === "EventTiming" && e.ph === "b" && (type === "keydown" || type === "click"))) trace.push(e);
    }
  };
  let sent: Promise<void> | undefined;
  const issue = ({ name }: { name: string }) => {
    if (name !== "onTurnEnd" || sent) return;
    sent = action === "key" ? page.keyboard.press("k") :
      action === "click" ? page.mouse.click(x, y) : page.mouse.wheel(0, -380);
    // Re-throw on await even if the browser closed while evaluating.
    void sent.catch(() => {});
  };
  cdp.on("Tracing.dataCollected", collect);
  cdp.on("Runtime.bindingCalled", issue);
  await cdp.send("Tracing.start", { categories: "devtools.timeline,blink.user_timing", transferMode: "ReportEvents" });
  try {
    // Raw JS as in the streaming study so tsx helpers cannot enter the page.
    await page.evaluate(`(async () => {
      const {setup, batches} = ${JSON.stringify(workload)};
      const action = ${JSON.stringify(action)};
      const send = m => window.__rpSocket.dispatchEvent(new MessageEvent('message', {data: JSON.stringify(m)}));
      const next = () => new Promise(resolve => requestAnimationFrame(resolve));
      const mark = name => performance.mark('input:' + name);
      const zone = document.querySelector('.output-zone');
      const textarea = document.querySelector('.prompt-box textarea');
      performance.clearMarks();
      await document.fonts.ready;
      let revision = 0, changed = false, i = -1;
      const observer = new MutationObserver(records => {
        revision++;
        if (i < 0 || changed) return;
        const answer = zone.querySelector('.turn-assistant');
        if (answer && records.some(r => answer.contains(r.target) ||
            Array.from(r.addedNodes).some(n => n.contains(answer)))) {
          changed = true;
          mark('change:' + i);
        }
      });
      observer.observe(zone.querySelector('.zone-content'), {childList: true, subtree: true, characterData: true});
      send({...window.__rpSession, resumed: false, replayPending: false});
      setup.forEach(send);
      const deadline = performance.now() + 30000;
      let stable = 0, seen = revision;
      while (!revision || stable < 3) {
        await next();
        const moving = document.getAnimations().some(a => (a.pending || a.playState === 'running') &&
          Number.isFinite(a.effect.getComputedTiming().endTime));
        stable = seen === revision && !moving ? stable + 1 : 0;
        seen = revision;
        if (performance.now() > deadline) throw Error('setup timeout');
      }
      for (let batch = 0; batch < batches.length; batch++) {
        await next();
        i = batch;
        changed = false;
        mark('batch:' + i);
        batches[i].forEach(send);
        do {
          await next();
          if (performance.now() > deadline) throw Error('unrendered update ' + i);
        } while (!changed);
        mark('frame:' + i);
        i = -1;
        await next();
        await next();
      }
      observer.disconnect();
      if (!document.querySelector('.activity-line') || document.querySelector('.settings-card') || textarea.value)
        throw Error('expected live turn, closed settings and empty prompt');
      const top = zone.scrollTop;
      if (action === 'wheel' && top < 380) throw Error('not enough transcript to scroll');
      let committed = false, acted = action === 'warmup', received = false;
      const effect = () => { if (!acted) { mark('effect'); acted = true; } };
      const completion = new MutationObserver(() => {
        if (!committed && !document.querySelector('.activity-line')) { mark('commit'); committed = true; }
        if (action === 'click' && document.querySelector('.settings-card')) effect();
      });
      completion.observe(document.body, {childList: true, subtree: true});
      const listeners = new AbortController();
      const opts = { capture: true, passive: true, signal: listeners.signal };
      if (!acted) {
        const type = action === 'key' ? 'keydown' : action;
        window.addEventListener(type, e => {
          if (!e.isTrusted || received) return;
          if (action === 'key' && (e.target !== textarea || e.key !== 'k')) return;
          if (action === 'click' && !e.target.closest('.sb-settings')) return;
          if (action === 'wheel') {
            if (e.deltaY >= 0 || !zone.contains(e.target)) return;
            performance.mark('input:wheel', {startTime: e.timeStamp});
          }
          mark('received');
          received = true;
        }, opts);
        if (action === 'key') textarea.addEventListener('input', e => {
          if (e.isTrusted && textarea.value === 'k') effect();
        }, opts);
        if (action === 'wheel') zone.addEventListener('scroll', e => {
          if (e.target === zone && zone.scrollTop < top - 100) effect();
        }, opts);
      }
      await next();
      mark('dispatch');
      send({type:'turn_end'});
      if (action !== 'warmup') window.onTurnEnd(action);
      do {
        await next();
        if (performance.now() > deadline) throw Error(JSON.stringify({action, committed, received, acted}));
      } while (!committed || !acted || (action !== 'warmup' && !received));
      await next(); await next(); await next();
      mark('end');
      listeners.abort();
      completion.disconnect();
    })()`);
    assert.equal(!!sent, action !== "warmup");
    await sent;
  } finally {
    try {
      await new Promise<void>((resolve, reject) => {
        cdp.once("Tracing.tracingComplete", () => resolve());
        cdp.send("Tracing.end").catch(reject);
      });
    } finally {
      cdp.off("Tracing.dataCollected", collect);
      cdp.off("Runtime.bindingCalled", issue);
    }
  }
  const text = await page.locator(".zone-content").evaluate(presentationText);
  assert.ok(text.length > 2500);
  if (action === "click") {
    await page.keyboard.press("Escape");
    await page.locator(".settings-card").waitFor({ state: "detached" });
  }
  if (action === "key") await page.locator(".prompt-box textarea").fill("");
  assert.deepEqual(errors, []);
  return { trace, digest: createHash("sha256").update(text).digest("hex") };
}

type Observation = ReturnType<typeof inputSample> & { browser: number; side: number; action: InputAction };
const records: Observation[] = [];
const ids = new Set<number>();
let reference: string | undefined, chrome: string | undefined, lastEnd = -Infinity;
for (const [group, order] of schedule.entries()) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN ?? "/usr/bin/google-chrome" });
  const pages: Target[] = [];
  try {
    chrome ??= browser.version();
    assert.equal(browser.version(), chrome);
    const system = await browser.newBrowserCDPSession();
    const processes = await system.send("SystemInfo.getProcessInfo");
    const pid = processes.processInfo.find(p => p.type === "browser")?.id;
    assert.ok(pid && pid > 0 && !ids.has(pid), "browser identity missing or repeated");
    ids.add(pid);
    await system.detach();
    for (const side of order.create) {
      const p = pages[side] = await setupBuiltPresentationPage(browser, roots[side], `input-${kind}-${group}-${side}`);
      await p.page.waitForFunction("window.__rpSession && window.__rpSocket.readyState === WebSocket.OPEN");
      await p.cdp.send("Runtime.enable");
      await p.cdp.send("Runtime.addBinding", { name: "onTurnEnd" });
    }
    const renderers: number[] = [];
    for (const action of ["warmup", ...order.inputs] as const) {
      for (const side of order.measure) {
        const { trace, digest } = await stream(pages[side], action);
        reference ??= digest;
        assert.equal(digest, reference, "rendered text changed");
        if (action === "warmup") continue;
        await save(`trace-${group}-${side}-${action}`, trace);
        const sample = inputSample(trace, action);
        if (renderers[side] === undefined) {
          assert.ok(!ids.has(sample.pid), "repeated renderer");
          renderers[side] = sample.pid;
          ids.add(sample.pid);
        }
        assert.equal(sample.pid, renderers[side]);
        assert.ok(lastEnd < sample.start, "overlapping or reversed streams");
        lastEnd = sample.end;
        records.push({ browser: pid, side, action, ...sample });
      }
    }
    console.log("completed browser", group + 1, "of", schedule.length);
  } finally {
    const closed = await Promise.allSettled(pages.filter(Boolean).map(async p => {
      try { await p.context.close(); } finally { await p.daemon.stop(); }
    }));
    await browser.close();
    const failed = closed.filter(result => result.status === "rejected");
    if (failed.length) throw new AggregateError(failed.map(r => r.reason), "input probe cleanup failed");
  }
}
await save("inputs", { kind, chrome, schedule, updates, builds, reference, records });
const summary = actions.map(action => {
  const metric = action === "wheel" ? "effect" : "duration";
  const turns = records.filter(r => r.action === action);
  const rows = schedule.map((_, i) => turns.slice(i * 3, i * 3 + 3).sort((a, b) => a.side - b.side).map(t => t[metric]));
  return { action, metric, ...(option ? { smoke: rows } : compareInputs(rows)) };
});
await save("input-summary", { diagnosticOnly: true, summary });
console.log(JSON.stringify(summary));
