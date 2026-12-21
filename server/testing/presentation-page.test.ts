import assert from "node:assert/strict";
import { test } from "node:test";
import type { BrowserContext } from "playwright-core";
import { setupPresentationPage } from "./presentation-page";

test("partial page setup always stops its daemon and preserves setup and cleanup errors", async () => {
  for (const failureAt of ["context", "page"] as const) for (const cleanupFails of [false, true]) {
    const setupError = new Error(`${failureAt} creation failed`);
    const closeError = new Error("context close failed");
    const stopError = new Error("daemon stop failed");
    let contextCloses = 0, daemonStops = 0;
    const context = {
      newPage: async () => { throw setupError; },
      close: async () => { contextCloses++; if (cleanupFails) throw closeError; },
    } as unknown as BrowserContext;
    await assert.rejects(setupPresentationPage({
      browser: { newContext: async () => { if (failureAt === "context") throw setupError; return context; } },
      startDaemon: async () => ({ port: 1234, stop: async () => { daemonStops++; if (cleanupFails) throw stopError; } }),
      token: "test", probe: "",
    }), error => {
      if (!cleanupFails) return error === setupError;
      assert.ok(error instanceof AggregateError);
      assert.equal(error.cause, setupError);
      assert.deepEqual(error.errors, failureAt === "context" ? [setupError, stopError] : [setupError, closeError, stopError]);
      return true;
    });
    assert.equal(daemonStops, 1);
    assert.equal(contextCloses, failureAt === "context" ? 0 : 1);
  }
});
