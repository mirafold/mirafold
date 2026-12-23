import {
  chmodSync,
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { chmod, mkdir, open, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import type { PromptOption, SessionMeta, SessionMsg, SessionMsgBody } from "../../protocol";
import type { Backend } from "../../adapters/types";
import { createLogger, scrubSelectedEndpoint, stateDir } from "../../log";
import {
  PROMPT_ALIAS_CAP,
  PROMPT_DESCRIPTION_CAP,
  PROMPT_LABEL_CAP,
  PROMPT_OPTION_CAP,
  PROMPT_VALUE_CAP,
  promptOptionIsControlSafe,
} from "../../prompt-options";
import { BUFFER_CAP, MAX_CHECKPOINT_BYTES } from "../limits";

const log = createLogger("session-store");
const SCHEMA_VERSION = 1;
// A record written by Mirafold never exceeds the ring's count cap; rejecting
// more keeps a corrupt local file from expanding into an unbounded array
// during recovery.
const MAX_BUFFER_MESSAGES = BUFFER_CAP;
const MAX_PROMPT_OPTIONS = PROMPT_OPTION_CAP;
// normalizePromptOptions caps each text and appends one ellipsis character,
// so the longest legitimate stored form is the cap plus one.
const CAPPED = (cap: number) => cap + 1;
const SESSION_ID = /^[A-Za-z0-9_-]{1,64}$/;
// The store's own temp-file name: `.<id>.<pid>.<uuid>.tmp` (see tempPath).
const OWN_TEMP = /^\.[A-Za-z0-9_-]{1,64}\.(\d+)\.[0-9a-f-]{36}\.tmp$/;

export type StoredSession = {
  version: typeof SCHEMA_VERSION;
  id: string;
  cwd: string;
  bangCwd: string;
  backend: Backend;
  resumeId?: string;
  instructionsVersion?: string;
  promptOptions: PromptOption[];
  buffer: SessionMsg[];
  nextSeq: number;
  name: string;
  status: SessionMeta["status"];
  lastActivity: number;
  createdAt: number;
  model?: string;
  usage?: { inputTokens: number; outputTokens: number; costUsd?: number };
};

export type StoredSessionIndex = {
  sessions: Map<string, StoredSession>;
  errors: Map<string, string>;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const sequenceSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const nonnegativeIntSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const idSchema = z.string().min(1).max(1_024);
export const MAX_NEXT_SEQ = 2 ** 48;
const jsonRecordSchema = z.record(z.string(), z.unknown());
const PICKER_ROW_CAP = 10_000;
const pickerRowSchema = z
  .object({
    label: z.string(),
    detail: z.string().optional(),
    current: z.boolean().optional(),
    text: z.string(),
  })
  .strict();

// Only messages that pass through SessionRegistry.deliver() belong in a
// checkpoint transcript. Per-viewport plumbing (agents, session_created,
// fs_*, pong, fleet snapshots) and replaceable prompt_options are excluded.
// Every object is strict and sequenced: a locally tampered/corrupt record can
// never smuggle an arbitrary frame back into the trusted browser shell.
const storedWireMessageSchema = z.discriminatedUnion("type", [
  // `parentId`: a subagent's prose, grouped under its spawn record.
  z
    .object({
      type: z.literal("text_delta"),
      text: z.string(),
      parentId: idSchema.optional(),
      phase: z.enum(["commentary", "partial", "final"]).optional(),
      seq: sequenceSchema,
    })
    .strict(),
  // Streamed output of a running call (TS.11): kept so a reload mid-command
  // still shows what had arrived.
  z
    .object({
      type: z.literal("tool_output_delta"),
      id: idSchema,
      text: z.string(),
      parentId: idSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  // A running call's latest bounded replacement snapshot (Phase TF): the
  // ring keeps one per id, so a reload mid-command shows the newest tail.
  z
    .object({
      type: z.literal("tool_output_snapshot"),
      id: idSchema,
      revision: nonnegativeIntSchema,
      head: z.string(),
      tail: z.string().optional(),
      omittedBytes: nonnegativeIntSchema.optional(),
      parentId: idSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  // A task's engine-reported lifecycle (Phase TF), one retained per id.
  z
    .object({
      type: z.literal("task_update"),
      id: idSchema,
      state: z.enum(["running", "completed", "failed", "interrupted", "unknown"]),
      label: z.string().optional(),
      agentType: z.string().optional(),
      action: z.string().optional(),
      report: z.string().optional(),
      reportTail: z.string().optional(),
      reportOmittedBytes: nonnegativeIntSchema.optional(),
      elapsedMs: nonnegativeIntSchema.optional(),
      parentId: idSchema.optional(),
      attempt: sequenceSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("status"),
      state: z.enum(["thinking", "tool"]),
      label: z.string().optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z.object({ type: z.literal("turn_end"), seq: sequenceSchema }).strict(),
  z
    .object({
      type: z.literal("error"),
      message: z.string(),
      terminal: z.literal(false).optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("render"),
      component: z.string(),
      props: jsonRecordSchema,
      id: idSchema,
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("picker"),
      id: idSchema,
      title: z.string(),
      rows: z.array(pickerRowSchema).max(PICKER_ROW_CAP),
      hint: z.string().optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("tool_use"),
      name: z.string(),
      detail: z.string().optional(),
      id: idSchema,
      input: jsonRecordSchema.optional(),
      parentId: idSchema.optional(),
      actions: z
        .array(z.object({ kind: z.enum(["read", "list", "search"]), target: z.string().optional() }).strict())
        .max(1_000)
        .optional(),
      attempt: sequenceSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("tool_update"),
      id: idSchema,
      detail: z.string().optional(),
      input: jsonRecordSchema.optional(),
      elapsedMs: nonnegativeIntSchema.optional(),
      parentId: idSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("tool_result"),
      output: z.string(),
      isError: z.boolean().optional(),
      id: idSchema,
      truncatedBytes: nonnegativeIntSchema.optional(),
      parentId: idSchema.optional(),
      tail: z.string().optional(),
      omittedBytes: nonnegativeIntSchema.optional(),
      // Any safe integer, like bang_end: an exit status is displayed, never
      // acted on.
      exitCode: z.number().int().min(-Number.MAX_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER).optional(),
      durationMs: nonnegativeIntSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("permission_request"),
      tool: z.string(),
      detail: z.string(),
      id: idSchema,
      // Set when the asker is a subagent (opaque spawn handle).
      parentId: idSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("permission_resolved"),
      id: idSchema,
      allow: z.boolean(),
      seq: sequenceSchema,
    })
    .strict(),
  z.object({ type: z.literal("user_prompt"), text: z.string(), seq: sequenceSchema }).strict(),
  z
    .object({
      type: z.literal("artifact"),
      html: z.string(),
      id: idSchema,
      title: z.string().optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("usage"),
      model: z.string().optional(),
      inputTokens: nonnegativeIntSchema,
      outputTokens: nonnegativeIntSchema,
      costUsd: z.number().nonnegative().optional(),
      seq: sequenceSchema,
    })
    .strict(),
  // `parentId`: a subagent's reasoning, grouped under its spawn record.
  z
    .object({
      type: z.literal("thinking_delta"),
      text: z.string(),
      parentId: idSchema.optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("notice"),
      text: z.string(),
      kind: z.enum(["retry", "compaction", "rate_limit", "refusal", "warning", "info"]).optional(),
      source: z.string().max(120).optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("bang_start"),
      command: z.string(),
      id: idSchema,
      silent: z.literal(true).optional(),
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("bang_output"),
      data: z.string(),
      id: idSchema,
      seq: sequenceSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("bang_end"),
      id: idSchema,
      // Any safe integer: a PTY's exit status is what it is (Windows DWORDs,
      // a sign-converted status) — displayed, never acted on.
      exitCode: z.union([z.number().int().min(-Number.MAX_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER), z.null()]),
      seq: sequenceSchema,
    })
    .strict(),
]);

const promptOptionSchema = z
  .object({
    trigger: z.enum(["/", "$"]),
    value: z.string().min(2).max(PROMPT_VALUE_CAP),
    label: z.string().min(1).max(CAPPED(PROMPT_LABEL_CAP)),
    description: z.string().max(CAPPED(PROMPT_DESCRIPTION_CAP)).optional(),
    argumentHint: z.string().max(CAPPED(PROMPT_VALUE_CAP)).optional(),
    kind: z.enum(["command", "skill"]),
    aliases: z.array(z.string().max(PROMPT_VALUE_CAP)).max(PROMPT_ALIAS_CAP).optional(),
    source: z.enum(["claude-code", "codex", "gemini-cli", "opencode", "mirafold"]).optional(),
  })
  .strict()
  .refine(
    (option) =>
      option.value.startsWith(option.trigger) &&
      ((option.trigger === "/" && option.kind === "command") ||
        (option.trigger === "$" && option.kind === "skill")) &&
      promptOptionIsControlSafe(option),
    { message: "unsafe prompt catalog entry" },
  );

/**
 * The registry's admission rule for one session-stream message: whatever
 * enters the ring will be checkpointed, and the decoder above is strict, so
 * one frame the decoder refuses makes the WHOLE session unrestorable at the
 * next start. Engine-authored values (a `NaN` token count, an array where a
 * record is due, an overlong id, a catalog entry with an empty label) are
 * therefore coerced where a legitimate reading exists and dropped otherwise
 * — decided HERE, against the same schemas, so the two can't drift (cold
 * review, 2026-08-26). Returns the message to broadcast, or undefined.
 */
export function admitForCheckpoint(msg: SessionMsg): SessionMsg | undefined {
  if (msg.type === "prompt_options") {
    const options = msg.options.filter((option) => promptOptionSchema.safeParse(option).success);
    return options.length === msg.options.length ? msg : { ...msg, options };
  }
  let m: SessionMsg = msg;
  if (m.type === "usage") {
    const count = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
    const inputTokens = count(m.inputTokens);
    const outputTokens = count(m.outputTokens);
    const costOk = m.costUsd === undefined || (typeof m.costUsd === "number" && Number.isFinite(m.costUsd) && m.costUsd >= 0);
    if (inputTokens !== m.inputTokens || outputTokens !== m.outputTokens || !costOk) {
      const { costUsd, ...rest } = m;
      m = { ...rest, inputTokens, outputTokens, ...(costOk && costUsd !== undefined ? { costUsd } : {}) };
    }
  } else if (
    (m.type === "tool_use" || m.type === "tool_update") &&
    m.input !== undefined &&
    !isObject(m.input)
  ) {
    const { input: _input, ...rest } = m;
    m = rest;
  } else if (m.type === "picker" && m.rows.length > PICKER_ROW_CAP) {
    m = { ...m, rows: m.rows.slice(0, PICKER_ROW_CAP) };
  }
  // An empty parentId is "no parent", not a subagent with an empty name.
  if ("parentId" in m && m.parentId === "") {
    const { parentId: _p, ...rest } = m;
    m = rest as SessionMsg;
  }
  // Judge — and return — the frame without a caller-supplied seq/replay:
  // the ring stamps seq itself, and a `replay` flag that rode in would be
  // stored and then refused by the strict decoder (cold review, round 3).
  const { seq: _seq, replay: _replay, ...body } = m;
  const judged = ("seq" in m || "replay" in m ? body : m) as SessionMsg;
  return storedWireMessageSchema.safeParse({ ...body, seq: 1 }).success ? judged : undefined;
}

const httpEndpointSchema = z.string().refine((value) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
});

/** A saved `Backend`. Unknown keys are dropped, never fatal (the record is
 *  ours; an older daemon's extra field must not strand a session). The
 *  co-occurrence rules are the ones `adapters/index.ts` produces; a record
 *  outside them is treated as tampering. */
const storedBackendSchema = z
  .object({
    agent: z.enum(["claude-code", "codex", "gemini-cli", "opencode"]),
    kind: z.enum(["none", "api-key", "subscription", "local", "gateway"]),
    live: z.boolean(),
    model: z.string().optional(),
    endpoint: httpEndpointSchema.optional(),
    provider: z.string().optional(),
    endpointSource: z.enum(["configured", "discovered"]).optional(),
    endpointAuth: z.enum(["api-key", "auth-token", "none"]).optional(),
  })
  .refine(
    (b) =>
      !(b.endpoint !== undefined && b.provider !== undefined) &&
      // An endpoint (and its source/auth) belongs to a `local` backend only.
      !(
        (b.endpoint !== undefined || b.endpointSource !== undefined || b.endpointAuth !== undefined) &&
        b.kind !== "local"
      ) &&
      // OpenCode's `provider` is the published CLASSIFICATION annotation and
      // rides with any kind; for other agents it is a local-provider identity.
      !(b.provider !== undefined && b.kind !== "local" && b.agent !== "opencode") &&
      !(b.kind === "gateway" && b.agent !== "opencode") &&
      !(b.endpointSource !== undefined && b.endpoint === undefined) &&
      // Configured (env) endpoints and header-credential modes are Claude-only.
      !(b.endpointSource === "configured" && b.agent !== "claude-code") &&
      !(b.endpointAuth !== undefined && b.agent !== "claude-code") &&
      // A real credential mode rides only with a configured endpoint.
      !(b.endpointAuth !== undefined && b.endpointSource !== "configured" && b.endpointAuth !== "none"),
  )
  .transform((b): Backend => {
    const base = {
      agent: b.agent,
      kind: b.kind,
      live: b.live,
      ...(b.model !== undefined ? { model: b.model } : {}),
      ...(b.provider !== undefined ? { provider: b.provider } : {}),
    };
    if (b.endpoint === undefined) return base;
    if (b.endpointSource === "configured") {
      return { ...base, endpoint: b.endpoint, endpointSource: "configured", endpointAuth: b.endpointAuth ?? "none" };
    }
    // Discovered — including an endpoint saved before `endpointSource`
    // existed: recovering it as a discovered, unauthenticated target
    // preserves the conversation; silently attaching a current credential
    // would not be safe.
    return {
      ...base,
      endpoint: b.endpoint,
      endpointSource: "discovered",
      ...(b.agent === "claude-code" ? { endpointAuth: "none" as const } : {}),
    };
  });

const finiteNonnegativeSchema = z.number().finite().nonnegative();

const storedUsageSchema = z.object({
  inputTokens: nonnegativeIntSchema,
  outputTokens: nonnegativeIntSchema,
  costUsd: finiteNonnegativeSchema.optional(),
});

/** The checkpoint envelope — everything except the transcript and catalog,
 *  which have their own decoders below. Version and id are checked before
 *  this runs so a foreign record reports "mismatched", not "malformed". */
const storedMetadataSchema = z.object({
  cwd: z.string(),
  bangCwd: z.string(),
  name: z.string(),
  // Bounded with HEADROOM, not at the safe-integer edge: a restored ring
  // increments from here for the session's whole life, and at 2^53−1 the
  // very next `nextSeq++` is a no-op that freezes every later seq (the
  // 1e300 case decoded outright before 2026-08-26; MAX_SAFE_INTEGER itself
  // pinned the stream after one message — cold review). 2^48 is beyond any
  // real session by a factor of ~10^9 and leaves 2^5 × 2^48 of room.
  nextSeq: z.number().int().min(1).max(MAX_NEXT_SEQ),
  lastActivity: finiteNonnegativeSchema,
  createdAt: finiteNonnegativeSchema,
  status: z.enum(["idle", "working", "permission"]),
  backend: storedBackendSchema,
  resumeId: z.string().min(1).max(512).optional(),
  instructionsVersion: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  model: z.string().optional(),
  usage: storedUsageSchema.optional(),
  buffer: z.array(z.unknown()).max(MAX_BUFFER_MESSAGES),
  promptOptions: z.array(z.unknown()).max(MAX_PROMPT_OPTIONS),
});

// Compile-time: the stored schema covers exactly the transcript — every
// message broadcast() can deliver has a strict schema above, and no
// per-viewport message does. prompt_options is the replaceable catalog kept
// beside the transcript, not in it.
type StoredType = z.infer<typeof storedWireMessageSchema>["type"];
type TranscriptType = Exclude<SessionMsgBody["type"], "prompt_options">;
const storedCoversTranscript: [
  Exclude<TranscriptType, StoredType>,
  Exclude<StoredType, TranscriptType>,
] extends [never, never]
  ? true
  : never = true;
void storedCoversTranscript;

function decodeTranscript(raw: unknown[], backend: Backend): SessionMsg[] {
  let decoded: z.infer<typeof storedWireMessageSchema>[];
  try {
    decoded = z.array(storedWireMessageSchema).parse(raw);
  } catch {
    throw new Error("malformed checkpoint transcript");
  }
  let previous = 0;
  for (const msg of decoded) {
    if (msg.seq <= previous) {
      throw new Error("malformed checkpoint sequence");
    }
    previous = msg.seq;
  }
  return decoded.map((msg) => {
    if (msg.type === "error") {
      return { ...msg, message: scrubSelectedEndpoint(msg.message, backend.endpoint) };
    }
    if (msg.type === "notice" && msg.source) {
      return { ...msg, text: scrubSelectedEndpoint(msg.text, backend.endpoint) };
    }
    return msg;
  });
}

function decodePromptOptions(raw: unknown[], backend: Backend): PromptOption[] {
  try {
    return z.array(promptOptionSchema).parse(raw).map((option) => {
      // Provenance is recomputed from trusted checkpoint backend identity,
      // never trusted from the mutable record itself. This also migrates
      // catalogs saved without `source` before their first replay.
      const { source: _storedSource, ...catalog } = option;
      const source =
        backend.live && backend.agent === "claude-code"
          ? ("claude-code" as const)
          : backend.live && backend.agent === "codex" && option.trigger === "$"
            ? ("codex" as const)
            : !backend.live && option.trigger === "$"
              ? ("mirafold" as const)
              : undefined;
      return source ? { ...catalog, source } : catalog;
    });
  } catch {
    throw new Error("malformed prompt catalog");
  }
}

function decodeStoredSession(raw: unknown, expectedId: string): StoredSession {
  if (!isObject(raw) || raw.version !== SCHEMA_VERSION || raw.id !== expectedId) {
    throw new Error("unsupported or mismatched checkpoint");
  }
  const parsed = storedMetadataSchema.safeParse(raw);
  if (!parsed.success) {
    // Name the part that failed so a log line points at backend/usage/status
    // rather than the whole record.
    const part = String(parsed.error.issues[0]?.path[0] ?? "metadata");
    throw new Error(
      `malformed checkpoint ${["backend", "usage", "status"].includes(part) ? part : "metadata"}`,
    );
  }
  const m = parsed.data;
  const buffer = decodeTranscript(m.buffer, m.backend);
  if ((buffer.at(-1)?.seq ?? 0) >= m.nextSeq) {
    throw new Error("malformed checkpoint sequence");
  }
  const promptOptions = decodePromptOptions(m.promptOptions, m.backend);
  return {
    version: SCHEMA_VERSION,
    id: expectedId,
    cwd: m.cwd,
    bangCwd: m.bangCwd,
    backend: m.backend,
    ...(m.resumeId !== undefined ? { resumeId: m.resumeId } : {}),
    ...(m.instructionsVersion !== undefined ? { instructionsVersion: m.instructionsVersion } : {}),
    promptOptions,
    buffer,
    nextSeq: m.nextSeq,
    name: m.name,
    status: m.status,
    lastActivity: m.lastActivity,
    createdAt: m.createdAt,
    ...(m.model !== undefined ? { model: m.model } : {}),
    ...(m.usage ? { usage: m.usage } : {}),
  };
}

/** How a routine save ended. `superseded` is an expected cancellation — a
 *  synchronous save or delete for the same session ran while it was being
 *  prepared — not a success and not a disk error. `busy` means another
 *  routine save for the id had not settled yet, so nothing was serialized. */
export type RoutineSaveOutcome = "committed" | "superseded" | "busy";

function processAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    // EPERM: exists, another user's. Only "no such process" means gone.
    return (err as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/** Owner-only, atomic local checkpoints. No dependency is warranted here:
 * this is one bounded JSON record per session, not a database or a protocol.
 *
 * Two save paths share the format and the temp-then-rename commit. `write()`
 * is synchronous and used at every boundary that carries a recovery contract.
 * `writeRoutine()` prepares the record's temp file with asynchronous I/O and
 * commits it only if no synchronous `write()`/`delete()` for that session ran
 * in the meantime — the generation guard that lets the interior-stream
 * debounce leave the event loop without an older save ever landing over a
 * newer one. */
export class SessionCheckpointStore {
  // The one routine save in flight per session id, present only while it is
  // preparing (valid or already superseded) — never a record of every session.
  private pendingRoutine = new Map<string, { valid: boolean }>();

  constructor(
    readonly directory = process.env.MIRAFOLD_SESSION_DIR || path.join(stateDir(), "sessions"),
  ) {}

  loadAll(): StoredSessionIndex {
    const sessions = new Map<string, StoredSession>();
    const errors = new Map<string, string>();
    if (!existsSync(this.directory)) return { sessions, errors };
    let names: string[];
    try {
      names = readdirSync(this.directory);
    } catch (err) {
      log.warn(`could not list saved sessions: ${err instanceof Error ? err.message : String(err)}`);
      return { sessions, errors };
    }
    this.sweepOrphanedTemps(names);
    for (const name of names) {
      if (!name.endsWith(".json")) continue;
      const id = name.slice(0, -5);
      if (!SESSION_ID.test(id)) continue;
      try {
        const file = path.join(this.directory, name);
        if (statSync(file).size > MAX_CHECKPOINT_BYTES) throw new Error("checkpoint is too large");
        const stored = decodeStoredSession(JSON.parse(readFileSync(file, "utf8")), id);
        sessions.set(id, stored);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        errors.set(id, message);
        log.warn(`saved session ${id} is unavailable: ${message}`);
      }
    }
    return { sessions, errors };
  }

  /** A routine save's temp file lives for the whole asynchronous
   *  preparation, so a daemon that dies mid-stream leaves it behind, and
   *  nothing else would ever remove it. Remove the ones our own naming
   *  scheme attributes to a process that no longer exists — never another
   *  live daemon's in-flight save, never a file we did not name. */
  private sweepOrphanedTemps(names: string[]) {
    for (const name of names) {
      const pid = Number(OWN_TEMP.exec(name)?.[1]);
      if (!pid || pid === process.pid || processAlive(pid)) continue;
      try {
        unlinkSync(path.join(this.directory, name));
        log.info(`removed an incomplete checkpoint left by exited process ${pid}`);
      } catch {
        // Already gone, or not ours to remove: recovery ignores it either way.
      }
    }
  }

  private serialize(session: StoredSession): string {
    if (!SESSION_ID.test(session.id)) throw new Error("invalid session id");
    const data = JSON.stringify(session);
    if (Buffer.byteLength(data) > MAX_CHECKPOINT_BYTES) {
      throw new Error("session checkpoint exceeds the 40 MB safety limit");
    }
    return data;
  }

  private targetPath(id: string) {
    return path.join(this.directory, `${id}.json`);
  }

  private tempPath(id: string) {
    return path.join(this.directory, `.${id}.${process.pid}.${randomUUID()}.tmp`);
  }

  /** A routine save still preparing for this id can no longer commit. Called
   *  by every synchronous mutation before its own work — including work that
   *  then fails — so a stale record can never land over a boundary save, a
   *  rename's rollback, or a deletion. */
  private invalidateRoutine(id: string) {
    const pending = this.pendingRoutine.get(id);
    if (pending) pending.valid = false;
  }

  write(session: StoredSession) {
    if (!SESSION_ID.test(session.id)) throw new Error("invalid session id");
    this.invalidateRoutine(session.id);
    const data = this.serialize(session);
    mkdirSync(this.directory, { recursive: true, mode: 0o700 });
    try {
      chmodSync(this.directory, 0o700);
    } catch {
      // Windows and restrictive filesystems may not implement POSIX modes.
    }
    const target = this.targetPath(session.id);
    const temp = this.tempPath(session.id);
    try {
      this.writeRecordSync(temp, data);
      renameSync(temp, target);
      try {
        chmodSync(target, 0o600);
      } catch {
        // See directory chmod note above.
      }
    } catch (err) {
      try {
        unlinkSync(temp);
      } catch {
        // The temp may never have been created or may already be renamed.
      }
      throw err;
    }
  }

  /** The synchronous record write: an exclusive owner-only temp file, the
   *  whole payload, a file sync, close. Overridable so a test can fail the
   *  disk stage below the routine-save invalidation. */
  protected writeRecordSync(temp: string, data: string) {
    const fd = openSync(temp, "wx", 0o600);
    try {
      writeFileSync(fd, data, "utf8");
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
  }

  /**
   * The interior-stream save: serialize NOW (the snapshot shares the live
   * ring array, so nothing may be captured across a yield), prepare a
   * sibling temp file with asynchronous I/O, then commit with the same
   * synchronous rename `write()` uses — but only if no synchronous save or
   * delete for this session has run since. The validity check and the
   * rename share one uninterrupted turn: an asynchronous rename after the
   * check could still finish after a newer boundary save.
   *
   * One routine save per id at a time; a second request while one is
   * preparing (even one already superseded) returns `busy` before doing any
   * work, so cancellation can never stack concurrent preparations. Every
   * outcome releases the temp file, the bookkeeping, and the payload; a
   * failure propagates to the caller's existing error path. */
  async writeRoutine(session: StoredSession): Promise<RoutineSaveOutcome> {
    if (!SESSION_ID.test(session.id)) throw new Error("invalid session id");
    if (this.pendingRoutine.has(session.id)) return "busy";
    const data = this.serialize(session);
    const op = { valid: true };
    this.pendingRoutine.set(session.id, op);
    const temp = this.tempPath(session.id);
    try {
      await this.prepareRoutineFile(temp, data);
      const hold = this.routineHold(session.id);
      if (hold) await hold;
      if (!op.valid) {
        // Disk already holds the newer synchronous record; a temp that
        // cannot be removed is housekeeping, not a failed checkpoint.
        await rm(temp, { force: true }).catch((err: unknown) =>
          log.warn(`could not remove a superseded checkpoint temp: ${err instanceof Error ? err.message : String(err)}`),
        );
        return "superseded";
      }
      renameSync(temp, this.targetPath(session.id));
      try {
        chmodSync(this.targetPath(session.id), 0o600);
      } catch {
        // See the directory chmod note in write().
      }
      return "committed";
    } catch (err) {
      await rm(temp, { force: true }).catch(() => undefined);
      throw err;
    } finally {
      // Identity-checked: a later routine save for the same id (after an
      // unload/reopen) must keep its own bookkeeping.
      if (this.pendingRoutine.get(session.id) === op) this.pendingRoutine.delete(session.id);
    }
  }

  /** Everything before the commit, off the event loop: the directory, an
   *  exclusive owner-only temp file, the whole payload, a file sync, close.
   *  Overridable so a test can fail one stage deterministically. */
  protected async prepareRoutineFile(temp: string, data: string): Promise<void> {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    try {
      await chmod(this.directory, 0o700);
    } catch {
      // See the directory chmod note in write().
    }
    const handle = await open(temp, "wx", 0o600);
    try {
      await handle.writeFile(data, "utf8");
      await handle.sync();
    } finally {
      await handle.close();
    }
  }

  /** Test seam: a promise here holds a prepared routine save just before
   *  its validity check, so races with synchronous saves are deterministic.
   *  Production returns nothing and adds no yield. */
  protected routineHold(_id: string): Promise<void> | undefined {
    return undefined;
  }

  delete(id: string) {
    if (!SESSION_ID.test(id)) return;
    this.invalidateRoutine(id);
    try {
      unlinkSync(this.targetPath(id));
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw err;
    }
  }
}
