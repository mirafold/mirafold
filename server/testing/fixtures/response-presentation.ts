import type { SessionMsg, WireMsg } from "../../protocol";

export const PRESENTATION_PROMPT = "Review the retry behavior.\n  Keep `literal` input and ## markers intact.";
export const PRESENTATION_CODE = 'const policy = { attempts: 3, timeoutMs: 5000 };\nconst source = "' + "workspace/".repeat(20) + 'retry.ts";';

/** Runs in the browser, after timing ends. Only the removed decoration is
 * excluded; literal prompt, answer, and command glyphs remain content. */
export function presentationText(root: HTMLElement): string {
  const nodes = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let text = "";
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    if (!node.parentElement?.closest(".turn-user:not(.turn-bang) > .glyph")) text += node.textContent ?? "";
  }
  return text;
}

/** Fixed copy for layout/density comparisons; the general review demo varies
 * its examples and therefore cannot serve as a before/after content oracle. */
export function presentationReviewMessages(): SessionMsg[] {
  return ([
    { type: "user_prompt", text: PRESENTATION_PROMPT },
    { type: "text_delta", text: `# Retry behavior\n\nThe retry limit is now explicit. Requests can recover from a temporary failure while preserving the original timeout.\n\n## What changed\n\n- The configuration names the maximum attempts.\n- The caller retains its existing error handling.\n\n\x60\x60\x60ts\n${PRESENTATION_CODE}\n\x60\x60\x60\n\n### Configuration\n\n| Setting | Previous | Current | Source |\n| --- | --- | --- | --- |\n| Attempts | Implicit | Three | ${"configuration/".repeat(12)}retry.ts |\n\n> A nested example keeps the surrounding reading width.\n>\n> \x60\x60\x60ts\n> const nested = true;\n> \x60\x60\x60\n\n- Keep related evidence together.\n\n  \x60\x60\x60ts\n  const insideList = true;\n  \x60\x60\x60` },
    { type: "render", id: "review-code", component: "code", props: { code: PRESENTATION_CODE, lang: "ts", filename: "retry.ts" } },
    { type: "render", id: "review-note", component: "card", props: { title: "Compatibility", body: "The caller keeps the same inputs and outputs.", kind: "info" } },
    { type: "tool_use", id: "review-check", name: "Bash", detail: "yarn test retry", input: { command: "yarn test retry" } },
    { type: "tool_result", id: "review-check", output: "The timeout assertion needs review.", isError: true, exitCode: 1 },
    { type: "text_delta", text: "## Next step\n\nReview the failing assertion before merging the change." },
    { type: "turn_end" },
  ] satisfies SessionMsg[]).map((message, i) => ({ ...message, seq: i + 1 }));
}

export const PRESENTATION_CASES = ["prose", "long-row", "history", "code-table", "tools", "paintings"] as const;
export type PresentationCase = typeof PRESENTATION_CASES[number];

/** A deterministic browser workload; no model, provider, or filesystem work. */
export function presentationWorkload(kind: PresentationCase, updates: number): {
  setup: WireMsg[];
  batches: WireMsg[][];
} {
  const setup: WireMsg[] = [];
  if (kind === "history") {
    for (let i = 0; i < 80; i++) setup.push(
      { type: "user_prompt", text: `Earlier request ${i + 1}` },
      { type: "text_delta", text: `## Review ${i + 1}\n\nThe implementation preserves the original content and ordering.\n\n- Check the result.\n- Keep the explanation readable.\n\n` },
      { type: "turn_end" },
    );
  }
  setup.push({ type: "user_prompt", text: "Review the implementation and explain the result." });
  if (kind === "long-row") setup.push({ type: "text_delta", text:
    "The response remains readable while additional details arrive. A long explanation needs consistent spacing and comfortable line lengths.\n\n".repeat(100),
  });
  if (kind === "paintings") setup.push(
    { type: "render", id: "checkpoint", component: "card", props: { title: "Review notes", body: "The next sections extend this response.", kind: "info" } },
    { type: "render", id: "table", component: "table", props: { title: "Checks", columns: ["Property", "Result"], rows: [["Ordering", "Preserved"], ["Content", "Complete"]] } },
  );
  const batches = Array.from({ length: updates }, (_, i): WireMsg[] => {
    if (kind === "tools") return [
      { type: "tool_use", id: `call-${i}`, name: "Bash", detail: `check source-${i}.ts`, input: { command: `check source-${i}.ts` } },
      { type: "tool_result", id: `call-${i}`, output: `Checked source-${i}.ts`, isError: false },
      { type: "text_delta", text: `Check ${i + 1} completed.\n\n` },
    ];
    if (kind === "code-table") return [{ type: "text_delta", text:
      `### Check ${i + 1}\n\n\x60\x60\x60ts\nconst result${i} = inspect("${"workspace/".repeat(10)}source.ts");\n\x60\x60\x60\n\n| Property | Result |\n| --- | --- |\n| Ordering | Preserved |\n| Content | Complete |\n\n`,
    }];
    return [{ type: "text_delta", text: i % 5 === 0
      ? `## Observation ${i + 1}\n\nThis section explains what changed and why it matters. `
      : "The response keeps its existing controls and exact content while presenting the explanation with clear spacing.\n\n" }];
  });
  return { setup, batches };
}
