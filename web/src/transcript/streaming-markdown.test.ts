import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import type { Root } from "mdast";
import type { Plugin } from "unified";
import { workspaceMarkdown } from "../registry/Md";
import { createStreamingMarkdown } from "./streaming-markdown";

const full = { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeHighlight] };
const workspace = workspaceMarkdown("/tmp/project", () => {});

function render(text: string, options: Options) {
  let tree: Root | undefined;
  const capture: Plugin<[], Root> = () => value => { tree = value; };
  const html = renderToStaticMarkup(createElement(ReactMarkdown, {
    ...workspace, ...options, remarkPlugins: [...options.remarkPlugins!, capture],
  }, text));
  return { html, tree };
}

test("each streamed prefix renders like full GFM, including source positions and late definitions", () => {
  const streaming = createStreamingMarkdown();
  for (const parts of [
    ["# Start\n\n", "A 😀 [file](file:///tmp/project/src/a.ts)\n\n", "A | B\n", "--- | ---\n", "1 | 2\n\n", "~~done~~ https://example.org"],
    ["[earlier][ref]\n\n", "Later\n\n", "[ref]", ": https://example.org", " \"title\""],
    ["[early]\n\n", "Safe\n\n", "[early]: javascript:alert(1)"],
    ["A[^n].\n\n", "[^n]: first\n\n", "    second\n"],
    ["Intro\n\n", "- [x] one\n\n", "  continued\n\n", "- two\n\n", "outside\n\n", "> Nested\n>\n> text"],
    ["Intro\n\n", "    code\n\n", "    more\n\n", "Heading\n", "===\n\n", "last"],
    ["Intro\n\n", "```ts\nconst x = 1;\n\n", "const y = 2;\n", "```\n\n", "after\n\n", "~~~js\nlet n=1;\n~~~"],
    ["Intro\n\n", "<script>\n\n", "evil()\n</script>\n\n", "[bad](javascript:alert%281%29)"],
    ["Intro\n\n", "Emoji \ud83d", "\udcdd\n\n", "End"],
    ["A\n\n", "\uFEFFtext\n\n", "x\r\n\r\n", "tail"],
    ["A\n\n", "x".repeat(65536), "\n\nend"],
  ]) {
    let text = "";
    for (const part of parts) {
      text += part;
      assert.deepEqual(render(text, streaming), render(text, full));
    }
  }
});

test("only the changing suffix reaches the parser, with a full parse on edits, late definitions or oversized input", () => {
  const seen: string[] = [];
  const count: Plugin = function () {
    const parse = this.parser!;
    this.parser = (text, file) => { seen.push(text); return parse(text, file); };
  };
  const streaming = createStreamingMarkdown();
  const options = { ...streaming, remarkPlugins: [count, ...streaming.remarkPlugins] };
  const first = "Complete paragraph.\n\n".repeat(100);
  const edited = "Replacement.\n\n[early]";
  const defined = edited + "\n\n[early]: /safe";
  for (const text of [first, first + "a", first + "ab\n\n", first + "ab\n\nc", edited, defined]) {
    assert.equal(render(text, options).html, render(text, full).html);
  }
  assert.deepEqual(seen, [first, "a", "ab\n\n", "c", edited, defined]);

  // Identical HTML cannot tell us whether an oversized draft was reused
  // or kept alive. Observe the actual parser input on either side of the cap.
  const prefix = "Opening.\n\n";
  const limit = prefix + "😀".repeat((65_536 - prefix.length) / 2);
  const oversized = limit + "!";
  const shorter = prefix + "back";
  for (const text of [prefix, limit, oversized, shorter, shorter + "!"]) render(text, options);
  assert.deepEqual(seen.slice(-5).map(text => text.length), [
    prefix.length, 65_536 - prefix.length, 65_537, shorter.length, "back!".length,
  ]);
});

test("identical highlighted fences reuse tokens, changed code and language are highlighted afresh", () => {
  const streaming = createStreamingMarkdown();
  const tokens: unknown[] = [];
  const inspect = (): ReturnType<typeof rehypeHighlight> => tree => {
    const pre = tree.children[0];
    if (pre.type === "element" && pre.tagName === "pre") {
      const code = pre.children[0];
      if (code.type === "element") tokens.push(code.children);
    }
  };
  const options = { ...streaming, rehypePlugins: [...streaming.rehypePlugins, inspect] };
  const js = "~~~js\nconst x = 1;\n~~~\n\n";
  for (const text of [js, js + "more", js.replace("1", "2"), js.replace("js", "css").replace("1", "2"),
    js.replace("js", "unknown-language"), "> ~~~ts\n> let y = 2;\n> ~~~"]) {
    assert.equal(render(text, options).html, render(text, full).html);
  }
  assert.equal(tokens.length, 5);
  assert.equal(tokens[0], tokens[1]);
  assert.notEqual(tokens[1], tokens[2]);
  assert.notEqual(tokens[2], tokens[3]);
});

test("unsupported languages keep their diagnostics and oversized input releases prior code tokens", () => {
  const streaming = createStreamingMarkdown();
  const messages: number[] = [];
  const tokens: unknown[] = [];
  const inspect = (): ReturnType<typeof rehypeHighlight> => (tree, file) => {
    messages.push(file.messages.length);
    const pre = tree.children[0];
    assert.ok(pre.type === "element" && pre.tagName === "pre");
    const code = pre.children[0];
    assert.ok(code.type === "element");
    tokens.push(code.children);
  };
  const options = { ...streaming, rehypePlugins: [...streaming.rehypePlugins, inspect] };
  const unknown = "~~~unknown-fixture\nfoo\n~~~\n\n";
  const known = "~~~bash\ncat <<MY_LONG_HEREDOC\nhello\nMY_LONG_HEREDOC\n~~~\n\n";
  for (const text of [unknown, unknown + "after", known, known + "x".repeat(65536), known]) {
    assert.equal(render(text, options).html, render(text, full).html);
  }
  assert.deepEqual(messages, [1, 1, 0, 0, 0]);
  assert.notEqual(tokens[2], tokens[3]);
  assert.notEqual(tokens[2], tokens[4]);
});
