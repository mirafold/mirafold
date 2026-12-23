import { test } from "node:test";
import assert from "node:assert/strict";

const { digestFrom } = await import("../../../scripts/codex-protocol-digest.mjs" as string);
const item = { properties: { type: { const: "agentMessage" }, text: { type: "string" } } };
const notification = { properties: { method: { enum: ["turn/started"] } } };
const request = { properties: { method: { const: "item/commandExecution/requestApproval" } } };
const v2 = { definitions: { ThreadItem: { oneOf: [item] }, ServerNotification: { oneOf: [notification] } } };
const requestSchema = {
  oneOf: [request],
  definitions: Object.fromEntries(["CommandExecutionRequestApprovalParams", "FileChangeRequestApprovalParams", "PermissionsRequestApprovalParams"].map((name) => [name, { properties: { threadId: { type: "string" } } }])),
};

test("the v2 aggregate alone cannot silently produce an empty request check", () => {
  assert.throws(() => digestFrom(v2), /refusing an empty protocol check/);
  assert.throws(() => digestFrom(v2, { oneOf: [] }), /refusing an empty protocol check/);
  assert.throws(() => digestFrom({ definitions: {} }, requestSchema), /refusing an empty protocol check/);
});

test("standalone server requests and approval fields are included in the digest", () => {
  const digest = digestFrom(v2, requestSchema);
  assert.deepEqual(digest.requests, ["item/commandExecution/requestApproval"]);
  assert.equal(digest.fields["CommandExecutionRequestApprovalParams.threadId"], "string");
  assert.throws(() => digestFrom(v2, { oneOf: [request] }), /omitted CommandExecutionRequestApprovalParams/);
});
