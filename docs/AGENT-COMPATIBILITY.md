# Agent compatibility

Mirafold runs the installed native agents; passing unit tests alone does not
prove that an updated engine still accepts its configuration or emits the
same events. `yarn test:agents` runs real engines against scripted providers
on loopback. It uses disposable workspaces and agent homes, with no real
provider credentials or metered model calls.

## Recorded versions

`server/testing/agent-versions.json` is the version record used by the native
fixtures and CI installation. As checked on December 19, 2026:

| Engine | Version | Native verification |
| --- | --- | --- |
| Codex | 0.179.0 | Render MCP, command/file write, usage, resume after writer exit, interruption, recovery; generated protocol digest including approval requests |
| Claude Agent SDK | 0.3.353 | Render MCP, approved file write, usage, resume, interruption, recovery |
| Gemini CLI | 0.74.1 | Render MCP, inherited file-write approval, usage, resume, interruption, recovery |
| OpenCode v1 | 1.19.6 | Render MCP, approval round trip, file write, subagent command and narration, usage, resume; published event/part schema |
| OpenCode v2 | 2.6.5 | **Unsupported.** Native startup identifies the incompatible API promptly; a full adapter migration is outstanding. |

The fixtures verify protocol and adapter behavior. They do not assess model
quality, real account entitlement, every native command or plugin, or every
operating system. CI runs this gate on Ubuntu 22.04. Existing adapter unit tests
continue to cover error paths, approval denial, task attribution and other
captured event combinations. A model-dependent live test remains separate.

## Running the gate

On a POSIX host, install the recorded Codex and Gemini versions and the OpenCode **v1** CLI.
The project already pins its bundled Claude SDK. Explicit executable paths
can be supplied through `MIRAFOLD_CODEX_BIN`, `MIRAFOLD_GEMINI_BIN` and
`OPENCODE_BIN`. A missing or mismatched required engine is a failure, not
proof of compatibility. The native command fixture needs a host where Codex
can initialize its own sandbox; an outer sandbox that hides Codex's socket
directory prevents that test from executing. The fixture first runs
`codex sandbox -- /bin/true` so native sandbox initialization failures retain
their diagnostics. GitHub's Ubuntu 24.04 runner failed this probe with
`bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`; the native
job uses Ubuntu 22.04 and does not alter host security settings or disable
Codex's sandbox. See the [upstream sandbox issue](https://github.com/openai/codex/issues/15057).

```sh
yarn test:agents
```

The Agent compatibility workflow runs on pull requests, manually, and every
Monday. It installs the recorded engines into runner temporary storage,
without adding them to Mirafold's application dependency tree. The scheduled
and manual runs also compare npm releases with the version record. A changed
release fails the check and needs review; the checker never updates pins or
schemas automatically. Scheduled workflows run from GitHub's default branch,
so this schedule becomes active when the workflow reaches that branch.

For an update, inspect the native release notes and schema changes, run the
native gate with that version, fix reproduced incompatibilities, and review
the resulting digest/version changes. Do not refresh a fixture solely to
make a drift assertion pass. The already-known OpenCode 2 migration is
reported separately by the release checker; unchanged 2.6.5 does not claim
v2 support or repeatedly obscure new-release alarms.

## OpenCode 2 migration boundary

OpenCode 2 replaces the v1 HTTP routes, message/part stream, configuration
injection and permission/recovery contracts. In a native 2.6.5 probe, the
old `/global/health` and `/mcp` URLs returned the web application, while
`/api/mcp` returned a location-scoped array without Mirafold's injected
renderer. Merely changing URL prefixes cannot preserve the existing adapter.
The [current API reference](https://opencode.ai/docs/build/api) describes its
session text/tool/execution events and session-scoped permission replies.

Until that migration is implemented and verified, use `opencode-ai@1.19.6`
or select an existing v1 executable with `OPENCODE_BIN`. Mirafold does not
replace the user's installed agent or modify their agent configuration to
force a downgrade. The full migration and its validation requirements are
recorded in `PLAN.md`; this maintenance branch does not claim to complete it.
