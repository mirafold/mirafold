import type { Nodes, Root } from "mdast";
import type { Parser, Plugin } from "unified";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

type Prefix = { text: string; lines: number; children: Root["children"] };
const maxCachedLength = 65_536;

// The suffix starts in column one. Preserve document coordinates for every
// nested node (including code and links), without moving cached nodes again.
function shiftSuffix(tree: Root, prefix: Prefix) {
  const nodes: Nodes[] = [tree];
  while (nodes.length) {
    const node = nodes.pop()!;
    if (node.position) {
      for (const point of [node.position.start, node.position.end]) {
        if (node === tree && point === node.position.start) continue;
        point.line += prefix.lines;
        if (point.offset !== undefined) point.offset += prefix.text.length;
      }
    }
    if ("children" in node) for (const child of node.children) nodes.push(child);
  }
  tree.children = prefix.children.concat(tree.children);
}

// Use only boundaries identified by the actual GFM parser. Blank lines
// inside lists, indented code, open fences and HTML do not close the block.
function stablePrefix(text: string, tree: Root): Prefix | undefined {
  for (let i = tree.children.length - 1; i >= 0; i--) {
    const node = tree.children[i];
    if (node.type !== "paragraph" && node.type !== "heading" && node.type !== "table") continue;
    const end = node.position?.end;
    if (end?.offset !== undefined && text.startsWith("\n\n", end.offset)) {
      return { text: text.slice(0, end.offset + 2), lines: end.line + 1, children: tree.children.slice(0, i + 1) };
    }
  }
}

// One entry per transcript, never a cache of the whole conversation. The
// parser still owns all syntax. Later definitions can reinterpret even a
// closed paragraph, so use the original full parse for those documents.
export function createStreamingMarkdown() {
  let prefix: Prefix | undefined;
  const reuseBlocks: Plugin = function () {
    const parse = this.parser as Parser<Root>;
    this.parser = (text, file) => {
      if (text.length > maxCachedLength || /\]:|\[\^|\r|\uFEFF/.test(text)) {
        prefix = undefined;
        return parse(text, file);
      }
      const previous = prefix && text.startsWith(prefix.text) ? prefix : undefined;
      // V8 substrings can retain their entire backing string. Detach the
      // suffix so a node from each update cannot pin every earlier draft.
      const tree = parse(previous ? structuredClone(text.slice(previous.text.length)) : text, file);
      if (previous) shiftSuffix(tree, previous);
      prefix = stablePrefix(text, tree);
      return tree;
    };
  };

  return { remarkPlugins: [remarkGfm, reuseBlocks], rehypePlugins: [createHighlighter()] };
}

type Highlight = ReturnType<typeof rehypeHighlight>;
type Element = Extract<Parameters<Highlight>[0]["children"][number], { type: "element" }>;
type Fence = { language: string; text: string; code: Element };

function containsPre(node: Element["children"][number]): boolean {
  return node.type === "element" && (node.tagName === "pre" || node.children.some(containsPre));
}

function createHighlighter() {
  // ReactMarkdown creates a new processor for every update. Initialize the
  // language registry only once, when a fence can actually be present.
  let highlight: Highlight | undefined;
  let fences = new Map<number, Fence>();
  const transform: Highlight = (tree, file) => {
    const source = String(file);
    const previous = fences;
    fences = new Map();
    if (!source.includes("```") && !source.includes("~~~")) return;
    // Some grammars remember delimiters as substrings of the last input.
    if (source.length > maxCachedLength) return rehypeHighlight()(tree, file);
    highlight ??= rehypeHighlight();

    // Keep only the preceding render's top-level code tokens. Nested fences
    // and changed text or language always go through the original plugin.
    const children = tree.children.filter((node, index) => {
      if (node.type !== "element") return false;
      if (node.tagName !== "pre") return node.children.some(containsPre);
      const code = node.children[0];
      if (code?.type !== "element" || code.tagName !== "code") return true;
      const body = code.children[0], classes = code.properties.className;
      if (body?.type !== "text" || code.children.length !== 1 || !Array.isArray(classes) || classes.length !== 1) return true;
      const language = String(classes[0]);
      const cached = previous.get(index);
      fences.set(index, { language, text: body.value, code });
      if (!cached || cached.language !== language || cached.text !== body.value) return true;
      code.properties.className = cached.code.properties.className;
      code.children = cached.code.children;
      return false;
    });
    highlight({ ...tree, children }, file);
    // Reproduce diagnostics such as unknown languages on every render.
    if (file.messages.length) fences.clear();
  };
  return () => transform;
}
