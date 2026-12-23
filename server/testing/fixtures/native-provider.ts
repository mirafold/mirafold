import http from "node:http";
import path from "node:path";
import type { AddressInfo } from "node:net";

export type NativeEngine = "claude" | "codex" | "gemini";
export type FixtureMode = "render" | "write" | "resume" | "hold" | "recover";

/** Scripted provider responses, not a replacement agent loop. The installed
 * engine must discover MCP, execute tools, apply permissions and persist its
 * conversation itself. This server binds only loopback and has no credentials. */
export async function nativeProvider(engine: NativeEngine, workspace: string) {
  let mode: FixtureMode = "render";
  let issued = false;
  let requests = 0;
  let held = false;
  let resumedHistory = false;
  const server = http.createServer(async (req, res) => {
    try {
      let raw = "";
      for await (const bytes of req) {
        raw += bytes;
        if (raw.length > 4 * 1024 * 1024) throw new Error("fixture request too large");
      }
      const body = JSON.parse(raw || "{}");
      if (req.url?.includes("count_tokens")) { res.end(JSON.stringify({ input_tokens: 100 })); return; }
      if (req.url?.includes("countTokens")) { res.end(JSON.stringify({ totalTokens: 100 })); return; }
      requests++;
      if (requests > 24) throw new Error("fixture request limit");
      if (mode === "hold") { held = true; return; }
      if (mode === "resume") resumedHistory ||= raw.includes("Native fixture");
      const tools: { name?: string; tools?: { name: string }[] }[] = engine === "gemini"
        ? (body.tools ?? []).flatMap((item: { functionDeclarations?: unknown[] }) => item.functionDeclarations ?? [])
        : body.tools ?? [];
      const namespace = tools.find((tool) => tool.name === "mcp__mirafold");
      let name: string | undefined;
      let args: Record<string, unknown> = {};
      let callNamespace: string | undefined;
      if (!issued && mode === "render") {
        name = tools.find((tool) => tool.name?.endsWith("render_card"))?.name;
        if (!name && namespace?.tools?.some((tool) => tool.name === "render_card")) {
          name = "render_card";
          callNamespace = namespace.name;
        }
        if (!name) throw new Error(`${engine} did not offer its render_card tool`);
        args = { title: "Native fixture", body: "The installed engine invoked this renderer." };
      } else if (!issued && mode === "write") {
        name = engine === "claude" ? "Write" : engine === "gemini" ? "write_file" : "exec_command";
        if (!tools.some((tool) => tool.name === name)) throw new Error(`${engine} did not offer ${name}`);
        args = engine === "codex"
          ? { cmd: "printf 'native edit\\n' > native.txt", workdir: workspace, max_output_tokens: 100 }
          : { file_path: path.join(workspace, "native.txt"), content: "native edit\n" };
      }
      issued = true;
      const text = `NATIVE_FIXTURE_${mode.toUpperCase()}_DONE`;
      const event = (type: string, data: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
      if (engine === "codex") {
        const item = name
          ? { type: "function_call", id: `fc-${requests}`, call_id: `call-${requests}`, name, ...(callNamespace ? { namespace: callNamespace } : {}), arguments: JSON.stringify(args) }
          : { type: "message", id: `message-${requests}`, role: "assistant", phase: "final_answer", content: [{ type: "output_text", text, annotations: [] }] };
        const response = { id: `resp-${requests}`, object: "response", created_at: 1, status: "completed", model: "gpt-5-codex", output: [item], usage: { input_tokens: 100, output_tokens: 10, total_tokens: 110 } };
        res.writeHead(200, { "content-type": "text/event-stream" });
        event("response.created", { response: { ...response, status: "in_progress", output: [] } });
        event("response.output_item.added", { output_index: 0, item: name ? { ...item, arguments: "" } : { ...item, content: [] } });
        if (name) event("response.function_call_arguments.delta", { item_id: item.id, output_index: 0, delta: JSON.stringify(args) });
        else event("response.output_text.delta", { item_id: item.id, output_index: 0, content_index: 0, delta: text });
        event("response.output_item.done", { output_index: 0, item });
        event("response.completed", { response });
      } else if (engine === "gemini") {
        const result = { candidates: [{ content: { role: "model", parts: name ? [{ functionCall: { name, args } }] : [{ text }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 10, totalTokenCount: 110 }, modelVersion: "gemini-2.5-pro" };
        if (req.url?.includes("streamGenerateContent")) {
          res.writeHead(200, { "content-type": "text/event-stream" });
          res.write(`data: ${JSON.stringify(result)}\n\n`);
        } else res.write(JSON.stringify(result));
      } else {
        const content = name ? { type: "tool_use", id: `tool-${requests}`, name, input: args } : { type: "text", text };
        const message = { id: `msg-${requests}`, type: "message", role: "assistant", model: "claude-sonnet-4-6", content: [content], stop_reason: name ? "tool_use" : "end_turn", stop_sequence: null, usage: { input_tokens: 100, output_tokens: 10 } };
        if (!body.stream) { res.end(JSON.stringify(message)); return; }
        res.writeHead(200, { "content-type": "text/event-stream" });
        event("message_start", { message: { ...message, content: [], stop_reason: null } });
        event("content_block_start", { index: 0, content_block: name ? { ...content, input: {} } : { type: "text", text: "" } });
        event("content_block_delta", { index: 0, delta: name ? { type: "input_json_delta", partial_json: JSON.stringify(args) } : { type: "text_delta", text } });
        event("content_block_stop", { index: 0 });
        event("message_delta", { delta: { stop_reason: message.stop_reason, stop_sequence: null }, usage: { output_tokens: 10 } });
        event("message_stop", {});
      }
      res.end();
    } catch (error) {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { message: String(error) } }));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    endpoint: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    setMode(next: FixtureMode) { mode = next; issued = false; held = false; },
    get held() { return held; },
    get resumedHistory() { return resumedHistory; },
    get requests() { return requests; },
    close() { server.closeAllConnections(); server.close(); },
  };
}
