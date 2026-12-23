# Response presentation proposal

**Status: implementation authorized — December 19, 2026.** After reviewing
and refining this proposal, Kyle authorized the complete six-level feature
on a new branch from `next`. `feature/response-presentation` starts at
`dd66015`. [PLAN.md](../PLAN.md), Phase RP, records execution and evidence.

**Agreed stylistic target: six.** Kyle chose the proposed incremental change
on his scale: terminal agents at one, current Mirafold at four, this work at
six. These numbers describe the intended degree of visual change, not an
objective score. Keep the design direction below. The refinement is to make
it reliably deliver a noticeable, cohesive improvement while feeling
familiar to someone who already uses Mirafold. A later eight is a separate
decision after using six; it is neither scheduled nor required for this
phase to count as complete.

## What the request means

Mirafold should exercise more visual judgment over the output zone. An
ordinary answer should look like content deliberately laid out for a web
page: readable hierarchy, consistent alignment, well-chosen spacing, and
supporting controls that do not compete with the answer. This should work
without asking the agent to use a special tool or write a more elaborate
response.

The desired improvement is composition, not the number of supported content
types. Mirafold already renders Markdown and paintings. More components,
colors, badges, or decoration would not by themselves make the everyday
reading experience better. A short answer should remain short; a technical
review should have clear sections and readable code; a long explanation
should sustain a comfortable reading rhythm.

The HTML-page comparison points to deliberate design decisions, rather than
a requirement to generate an HTML page for every response. A bespoke page
can make content-specific editorial choices. Mirafold can supply a coherent
design system immediately, but should not invent a title, importance ranking,
summary, chart, or success state that the agent did not provide. Unstructured
prose remains prose. Existing semantic structure determines its treatment.

The result should feel calm enough to use all day and complete enough to
look intentional while streaming. It must not become an animated landing
page, a dashboard of cards, or a presentation that needs time to finish
formatting after the words arrive. Fidelity to a terminal agent's behavior
does not require reproducing terminal typography throughout its answers.

### What a regular Mirafold user should experience

The output should be easier to scan at a glance and more comfortable to
read closely. Requests must remain distinguishable from answers; headings
must establish useful hierarchy; code and tables must be readable; and the
user must still notice failures, pending decisions, and ongoing work. The
same controls should do the same things in the same sequence. Styling must
not demand that a returning user relearn Mirafold.

Six is complete when ordinary answers, technical reviews, and tool-heavy
sessions all meet those goals together. A short answer does not need extra
visual treatment to demonstrate the redesign. Empty space does not need
filling. Preserve the existing palette, left alignment, overall shell
layout, and immediate flow of output; concentrate the visual change in the
specific treatments below.

Use this priority when choices conflict: content and control fidelity,
readability and accessibility, the rendering budget, then visual polish.
Reject a decorative change that makes the first three worse. Shared CSS
values are sufficient preparation for any later stylistic evolution; do
not build a general layout engine, a new theme system, or alternate modes
for an unrequested eight.

## Verified starting state

This investigation used core `next` and `origin/next` at
`dd66015a2ca5b2f4280ade932bb20d13c1048cdd`, including the merged response
disclosure controls. These are observations about that revision, not claims
about production deployment.

An unchanged production build ran in an isolated copy with the scripted mock
agent and real Chrome. Four fixtures were captured at 1440 × 1050 in the
default dark theme and 390 × 844 in Standard light: `short-document`,
`markdown-review`, `live-document`, and `tool-activity`. The captures and
computed-style observations are temporary investigation artifacts under
`/tmp/mirafold-presentation-plan/`; future implementation must regenerate its
own durable before/after evidence. Desktop review, mixed-document, activity,
short-answer, and phone mixed-document screenshots were visually inspected.
The demo banner belongs to the fixture environment, not this redesign.
No current rendering-performance baseline was established in this pass.

| Observed behavior | Evidence | Implication for the proposal |
|---|---|---|
| Body prose already uses a proportional system font, transparent background, and a reading-width limit. | `05-transcript.css`; Chrome measured 16px text, 25.92px line height, and a 695.55px prose width on this desktop. | Do not describe this as converting unformatted terminal text into Markdown or introducing proportional body text. |
| Response documents already have a 76ch prose measure and a 1160px rich-content measure. | `.response-document` and its child rules in `05-transcript.css`. | Retain this foundation and make its use consistent. |
| The entire Markdown row is restricted to the prose measure, including its code fences and tables. Direct paintings can use the wider measure. | `.response-document > .turn-assistant` versus `.turn-render`; the mixed fixture measured prose at 695.55px and its table painting at 1160px. | Equivalent kinds of content should receive equivalent available space regardless of how the agent delivered them. |
| Common painting cards have a 720px cap; several compact components have 560px caps. | `.rc`, `.rc-todos`, `.rc-kv`, and related rules in `07-registry.css`; mixed-fixture card measured 720px. | Some neighboring blocks currently end at different widths for implementation-specific reasons. Consolidate related content, preserving intentional compact controls. |
| Heading hierarchy is 24px / 18.88px / 16px for h1/h2/h3, with an h1 divider and an h2 accent rail. | `05-transcript.css` and desktop/phone computed styles. | Increase differentiation modestly and let typography and spacing carry more of the hierarchy. |
| Ordinary submitted requests are monospace command strips with a green left rail and a prompt glyph. | `OutputZone.tsx` user entry; `.turn-user` in `05-transcript.css`; screenshots. | This is a conspicuous terminal cue even when the request is ordinary language. |
| Many activity labels and summaries use small monospace text. | `06-tools.css`; tool-activity screenshot. | Separate natural-language labels from actual commands and paths typographically. |
| Transcript entries have a 160ms rise/fade; paintings and artifacts have a 220ms mount animation. | `14-polish.css`, `07-registry.css`, and `09-artifacts-pinning.css`; computed animation durations. | Remove decorative arrival motion in this scope. These durations are appearance transitions, not evidence of 160–220ms of blocked computation. |
| Markdown fences and code paintings already share a header and copy control. | `Md.tsx` uses `CodeHead` from `Code.tsx`. | Reuse the existing treatment rather than introducing a competing code component. |
| Current presentation tests assert the green request rail, gradient outline, h1 divider, and h2 marker. Screenshot normalization forces `.rc` descendants into Liberation Mono. | `document.e2e.ts` LD.2; `ui/visual-snapshot.ts`. | Deliberately revise decorative assertions and font normalization; retain semantic and functional coverage. |

Phone captures had 364px available content width. The observed prose and
paintings fit that width, and the capture script's horizontal-overflow
checks passed. This is viewport coverage, not proof of performance on a
physical phone, every theme, or every content type.

## Proposed visual direction

### One composition across the response

Keep the answer on the bare canvas, on the existing left alignment, with no
outer answer card or chat bubble. Use the same spacing and typography rules
for ordinary Markdown and agent-authored paintings. The shell remains a
workbench around a composed document; folder tree, file view, prompt box,
status bar, and other surfaces are not being redesigned in this phase.

Preserve the two useful widths: 44rem for reading and up to 1160px for wide
technical material. The 44rem length is 704px at the default body size,
close to the observed 696px starting measure, and stays consistent across
different child fonts without JavaScript measurement. Empty space beside short prose is
acceptable; filling it with decoration is not a goal. Submitted request
bands should use the response's outer measure so their edges participate in
the same composition, while their text remains comfortable to read.

Allow a Markdown row's outer wrapper to use the rich measure. Constrain its
ordinary text blocks, headings, lists, and quotes to the prose measure;
allow direct code fences and table wrappers to use the rich measure. Keep
code nested in lists or quotes within that semantic context. Use CSS and
existing wrappers, not DOM reparenting, duplicate Markdown passes, or text
inspection. Small tables need not stretch every cell across all available
space; they should simply have access to it when required.

Define the prose measure from the body-text size and reuse that length;
applying `76ch` independently to a larger heading or a monospace element
would give it a different measure. Keep these width rules scoped to the
main response's Markdown. Embedded Markdown in table cells, cards, quotes,
and nested lists must retain its containing block's limits. Do not use
negative margins or viewport-sized widths to escape those limits.

### Type and spacing with a clearer hierarchy

Keep system fonts and approximately 16px body text with a 1.6 line height.
Initial design targets are h1 28px, h2 22px, h3 18px on desktop, with h1
26px and h2 20px on phone. These are proposed starting values, not a claim
that their final appearance has been tested. Existing headings keep their
semantic levels; do not promote a bold first sentence to a title.

Use more space before a section than between its heading and first
paragraph. Use a small shared spacing scale, initially 4/8/12/16/24/32px,
rather than accumulating arbitrary margins from each component. Coordinate
wrapper gaps and block margins so a component boundary does not introduce
an unexplained double gap. Preserve the close relationship between a
paragraph and its list or code example.

Keep these choices in a small set of response-scoped CSS values in the
existing stylesheets. Values may be tuned against the complete fixtures;
consistent hierarchy and comfortable density are the contract, rather than
making every initial pixel value immutable. Use available container space,
not the viewport alone, when checking layouts with open side surfaces.

Remove the mandatory h1 divider and h2 green rail. Actual Markdown
horizontal rules, quotes, warning states, and focus indicators retain their
meaningful treatments. Keep inline code compact and links recognizable.
Review code body size independently of inline code: target roughly 13–14px
for technical blocks without compounded relative-size shrinking, retaining
local scrolling instead of shrinking text to fit a wide line.

### Requests and activity support the reading flow

Ordinary submitted requests become quiet neutral bands with proportional
text and a restrained outline. Remove their terminal prompt glyph and
green rail, keep exact text and unmistakable separation from the answer,
and preserve submitted-input navigation. Do not add a redundant “YOU”
label. Actual bang commands retain their command identity and monospace
content; the prompt box remains outside this work.

The submitted request remains literal text, with its existing whitespace
and wrapping behavior. Do not start interpreting Markdown in requests as
part of changing the font. Check long and multiline prompts and the input
navigation controls after removing the glyph; there must be no empty glyph
column or crowding of the remaining controls.

Use the UI font for natural-language activity summaries, counts, and
controls. Keep actual command strings, file paths, code, raw tool input and
output, and inert subagent reports in their existing technical treatment.
This does not authorize parsing those strings to guess which words are
technical. Use existing structured fields and narrowly scoped classes.

Keep the recently merged Show/Hide controls, their default states, explicit
saved choices, previews, and error visibility. Do not hide more activity,
move it into a sidebar, reorder it after the answer, or introduce another
disclosure mode. Secondary styling must remain legible: failures, permission
requests, and running state must be easy to notice, with meaning conveyed
by text as well as color.

### Paintings belong to the same document

Align text-heavy cards, lists, and key/value presentations with the prose
measure when that content benefits from a reading column. Keep code,
tables, diffs, charts, images, and artifacts eligible for the rich measure.
Intentionally compact controls can stay compact; this is not a rule to
stretch every component.

Reuse consistent title sizes, padding, border strength, radii, and code/table
headers across equivalent representations. Reduce redundant framing around
plain informational content only where the frame carries no interaction or
meaning. Explicit info/warning/error cards, selectable options, pin
affordances, and the sandboxed-artifact boundary must remain recognizable.
Apply response-context styles narrowly so standalone and pinned components
continue to work. Do not restyle an artifact's internally authored HTML.

Remove decorative mount fades/slides from responses, their supporting
activity, and paintings in the output zone. New content should appear in
its final styling immediately. Meaningful live-state indicators, focus and
hover feedback, and existing reduced-motion support remain. No new fonts,
image assets, gradients, glows, ornamental badges, entrance choreography,
or runtime design library are required.

All seven existing themes must express the same hierarchy through their
existing color tokens. Do not introduce a separate response theme, a
settings panel, or a density-mode feature to avoid choosing a good default.

## Architecture and behavior boundaries

`OutputZone.tsx` receives projected rows and calls
`groupResponseDocuments`. `ResponseDocument.tsx` supplies a transparent
wrapper. `AssistantTurn` is memoized and uses the existing ReactMarkdown,
GFM, and syntax-highlighting pipeline. Unchanged settled text can skip that
work. The [streaming optimization](ARCHITECTURE.md#response-presentation-phase-rp)
reuses completed top-level blocks of a growing row when the source and
Markdown context permit, with a full parse for ambiguous cases. `RenderBlock` is
memoized and validates component props through the existing schema.

Keep that path. Do not concatenate an entire response for another parse,
rescan the transcript for styling, add a semantic classifier, rewrite
projection/grouping, or move mounted components between parents. Stable
keys alone do not protect state if ancestry changes. Existing actions,
selection, focus, copy, file links, iframe state, pinning, disclosure
persistence, and replay identity must survive the visual change.

The wire protocol, adapters, agent instructions, native outcomes, content
order, source attribution, workspace trust, permission handling, and
sandbox boundaries remain behaviorally unchanged. Agent-authored claims
must not acquire styling that implies Mirafold independently verified
them. No new model call, tokens, render-tool requirement, server round trip,
or waiting for turn completion belongs to this proposal.

This deliberately revises visual choices in
[LIVE-DOCUMENT-VIEW.md](LIVE-DOCUMENT-VIEW.md): request-strip styling,
heading decoration, and width assignment. Its fidelity, ordering, stable
ancestry, left alignment, short-answer restraint, and trust contracts remain.
Update that document and the architecture's presentation contract during
implementation; the present proposal does not retroactively rewrite the
earlier approved design as if this one had shipped.

## Performance acceptance

The user constraint is a few milliseconds of **additional** rendering work,
without a noticeable wait. It is not a claim that total model-to-screen
latency can be three milliseconds. The existing delta queue already flushes
on the next animation frame, with a 50ms fallback when animation frames do
not run, and flushes before non-delta messages to preserve order. Preserve
that scheduling; add no debounce, timer, extra frame, or formatting phase.

CSS still incurs style, layout, and paint work. Browser documentation
explains why complex layout and forced layout can be expensive; avoiding
JavaScript alone is not proof of meeting the budget.
See [web.dev on layout cost](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing).

Proposed gate on a recorded reference machine and browser:

- Added browser work attributable to presentation should be at most 3ms at
  the median, p95, and p99 of matched visible updates. Report all three and
  the worst observed update; averages alone do not pass the gate. Apply
  this separately to each scenario and machine/throttling condition, so a
  faster simple case cannot conceal a slower long-history case.
- Any reproducible presentation-attributable increase above 5ms for a
  supported fixture fails, even if percentiles conceal it. Simplify the
  design before considering a weaker budget.
- No additional scheduled frame before first visible text, no new
  end-of-answer layout pass, and no repeatable increase in missed frames or
  scroll jumps. Frame cadence is a separate check: a small amount of work
  can still miss a frame deadline.
- No new runtime dependency, font download, or external asset request.
  Prefer no added runtime JavaScript. Any necessary markup change must be
  included in the measured candidate.

Build the baseline and candidate in production mode with identical payloads,
delta timings, viewport, theme, browser version, and machine conditions.
Record the source revisions, dependency lock, build command, browser and
operating-system versions, and processor. If implementation starts from a
newer `next`, establish that revision's baseline before styling changes;
the investigation commit is historical evidence, not a stale merge base.
Use browser-local timing and a Chrome trace to separate scripting, style,
layout, and paint from network and automation overhead. Record the existing
delta-queue wait separately from the work after a batch reaches the UI.
Do not claim that a JavaScript callback timestamp alone measures display.
Chrome's [Performance panel reference](https://developer.chrome.com/docs/devtools/performance/reference)
describes the relevant tracing surfaces. React Profiler can diagnose React
rendering but is not the end-to-end gate; it excludes browser paint and adds
overhead ([React Profiler reference](https://react.dev/reference/react/Profiler)).

Start with three warmups and twenty alternating baseline/candidate runs,
collecting at least 1,000 matched streaming updates per streaming scenario.
Include an unchanged-baseline control comparison to quantify noise. Record
cold first-visible-content runs separately. If noise makes a three-
millisecond difference unresolved, report the result as inconclusive and
improve the measurement; do not mark it passed.

Count actual content-changing UI batches, not incoming tokens, idle frames,
or animation ticks. Record their payload sizes and update counts to show
that the two runs rendered equivalent work; delaying or skipping updates
cannot produce a passing result. Keep instrumentation test-only and
equivalent on both builds. Avoid screenshots, DOM measurement polling, and
extra diagnostic React profiling during the timed runs. Use separate runs
for visual inspection and deeper diagnosis.

Include ordinary prose, a long growing Markdown row, long settled history,
wide code/tables, bursts of tool activity, and mixed mounted paintings.
Measure an unthrottled desktop and a 4× CPU-throttled run; physical-phone
timing is additional evidence when a device is available, not something
viewport emulation proves. This budget is testable on the recorded
conditions, not a guarantee for every browser on every machine.

Existing Markdown parsing, highlighting, and painting work may dominate
some cases. That has not been established as a current defect here. Record
baseline cost separately; do not turn this into an unproven parser rewrite,
virtualization project, or unrelated optimization effort.

Keep the driver narrow: one reproducible browser comparison, using the
installed tooling. RP.2 and RP.3 run focused comparisons while styles
change; RP.4 runs the complete gate on the final candidate. Repeat a full
gate only after relevant changes or an unresolved result. This phase does
not create a general benchmarking service or continuous runtime telemetry.

## Acceptance beyond timing

| Coverage | Required outcome |
|---|---|
| One-sentence answer | Remains a plain short answer, without manufactured headings, blank sections, or a padded answer card. |
| Submitted requests | Still identifiable as the user's words. Literal multiline text, long links, and navigation remain usable, with no empty glyph space or added Markdown interpretation. |
| Review with headings, lists, code, and table | Clear hierarchy, consistent technical-block treatment, readable code, and coherent widths. Existing text and copy results are preserved. |
| Long prose with no headings | Comfortable reading without invented sections or semantic classification. |
| Streaming and interrupted responses | Inspect first visible content, mid-stream interruption by a tool/painting, and completion. Correct order; no finish-time restyle; stable mounted identities, selection, focus, and follow-tail behavior. Scrolling back to read must not be overridden by new output. |
| Tool calls, reasoning, tasks, failures | Existing controls, saved disclosure states, source attribution, raw content, and visible failure/running states remain correct. |
| Paintings, artifacts, and pin dock | Existing actions and iframe state survive; trust boundaries remain visible; context-specific CSS does not damage pinned content. |
| Desktop, panels, and phone | Review at 1440px, 980px with side surfaces/pins, and 390px/320px phone widths. No page-wide horizontal overflow; code/tables own keyboard-accessible local scrolling. |
| Themes and accessibility | Inspect all seven themes; full light/dark comparisons; readable contrast, semantic headings, focus visibility, existing 44px phone disclosure targets, and text zoom/reflow. |
| Information density | Keep the visible content span of ordinary medium-length fixtures within 15% of baseline height, at the same viewport and disclosure state. Measure content, not the blank scroll viewport. If the design exceeds this, reduce unnecessary spacing while retaining readable type. Generous padding alone is not success. |

Natural reflow as text arrives or incomplete Markdown becomes complete
still occurs in the existing renderer. Compare this with the baseline;
the requirement is no additional presentation-induced regrouping, final
restyle, or loss of the reader's position, not an impossible promise of
zero layout changes during streaming.

Use real application screenshots including the request and surrounding
activity, not only isolated component pictures. Preserve functional
assertions when revising tests for the intentionally changed decoration.
Normalize fonts for repeatable snapshots by their intended proportional or
monospace role; the current blanket `.rc *` monospace override must not hide
the actual presentation. Inspect ordinary system-font screenshots too.

Correct font normalization in RP.1, before freezing the visual baseline,
and use the same normalization for baseline and candidate. Substitute
deterministic font families while preserving the application's own
proportional/monospace choices. Capture separate ordinary-font views to
check the real experience. Screenshot helpers that disable animations are
appropriate for static comparisons only: performance and arrival-behavior
checks must use the application's actual motion settings.

### Review the experience, then stop at six

Compare complete before/after views for an ordinary explanation, a code
review, and a tool-heavy session. Each must show the intended improvement
without relying on a specially composed rich demo. Read the long fixture,
copy code, open details, follow a file link, navigate to an earlier request,
and read old output while another response streams. Record which existing
tests cover those actions and only add coverage for actual gaps.

Use `document.e2e.ts` for composition, widths, and themes;
`response-disclosures.e2e.ts` for the recently agreed controls;
`follow-tail.e2e.ts` and `transcript-fidelity.e2e.ts` for live/replay order
and reading position; and the existing component, workspace-link, and
input-navigation suites for their interactions. Update obsolete decorative
assertions deliberately; do not remove content, state, or accessibility
assertions to make new screenshots pass. Verify Chromium, Firefox, and
WebKit through the existing browser/visual tooling, with detailed timing
on the recorded Chromium reference environment.

The final review must be able to point to clearer hierarchy, consistent
related blocks, quieter surrounding chrome, and preserved information
density, alongside the functional and performance evidence. Record any
remaining visual roughness candidly. No participant feedback or physical
device measurement is implied unless actually obtained. Once those goals
are met, this is a finished six. Do not continue restyling toward eight
because more elaborate design is possible. A later request can build on
the same CSS rules and evidence after ordinary use reveals a specific need.

## Original file scope and execution

**Modified during future implementation:** primarily
`web/src/styles/05-transcript.css`, `06-tools.css`, `07-registry.css`,
`14-polish.css`, and `15-phone.css`; `01-frame.css` only for necessary shared
tokens, and `09-artifacts-pinning.css` only if scoped output-zone overrides
cannot cover artifact arrival motion. Small changes to `OutputZone.tsx`
and its existing components may remove the ordinary request glyph or add
presentation hooks. Change `Md.tsx` or `ResponseDocument.tsx` only if the
existing semantic wrappers cannot express the agreed layout. No new state
or renderer is planned.

**Tests/docs modified during implementation:** `document.e2e.ts`, relevant
response/component/browser assertions, `server/testing/ui/visual-snapshot.ts`
and its snapshots, `docs/ARCHITECTURE.md`, `docs/LIVE-DOCUMENT-VIEW.md`, this
proposal, and `PLAN.md`. Source behavior, test assertions, and documentation
changes must be reported separately.

**Existing test data to reuse:** `server/adapters/mock/mock.ts` and
`server/testing/fixtures/mock-prompts.ts` already provide `short-document`,
`markdown-review`, `live-document`, `tool-activity`, `responsive-document`,
and `document-closure`. Start there and add only cases the acceptance matrix
needs that those scenarios do not cover. Mock playback or fixture additions
must not change real-agent behavior.

**New implementation files:** `scripts/check-response-presentation-performance.ts`,
`server/testing/fixtures/response-presentation.ts`, and
`server/testing/e2e/response-presentation.e2e.ts`. The deterministic fixture
is necessary because the general Markdown-review demo randomizes wording.
`server/testing/presentation-timing.ts` and its unit suite isolate the trace
analysis and acceptance checks. These are test tooling, with no dependency
addition or production instrumentation.

Phase RP has four ordered, single-pass Steps: establish evidence and the
measurement gate; implement ordinary response composition; align paintings
and activity; verify the complete design and prepare the PR. Kyle has
authorized all four on `feature/response-presentation`, based on fresh
`next` at `dd66015`. This work does not include a production deployment.

The subsequent [streaming optimization](RESPONSE-PRESENTATION-STREAMING.md)
adds a parser and highlighter cache in `web/src/transcript/streaming-markdown.ts`,
created by `OutputZone.tsx`. It adds tests alongside the cache and in the
existing response presentation browser suite. The two type imports use
already locked packages, now declared directly in `package.json`.

## Measurement implementation and limits

The browser driver runs two already-built isolated copies with identical
dependency locks. Browser-local wire messages pass through the production
WebSocket handler, delta queue, projection, React rendering, and CSS. Every
batch must change the output; final text must match apart from the deliberately
removed request glyph. Timing version 2 counts the union of all recorded
positive-duration complete Chrome scopes on the measurement marker's exact
renderer process/thread, clipped to its window. Nested events are counted
once. These are recorded elapsed work durations, not literal CPU time or
physical display timestamps. The historical `script` field is residual
main-thread work, including JavaScript, garbage collection and dispatch.
The initial event-name whitelist omitted work outside its named callbacks;
historical version 1 totals cannot certify acceptance. The run analyzer
requires version 2. `scripts/recalculate-response-presentation-run.ts` can
derive it from a complete trace set while retaining the original files and
verifying that each trace exactly reproduces its legacy measurements.
Output includes each
phase, median/p95/p99, maximum, per-update samples, build asset hashes,
browser/OS/CPU details, and the lock hash.

Setup waits for content mutations and finite animations to settle. It does
not suppress motion, substitute fonts, or take screenshots during timing.
The first streaming batch after a fresh document reload is saved separately;
this uses a warm browser cache and is not a cold network-load measurement.
The driver rejects insufficient streaming sample/run counts and exits
unsuccessfully if either the streaming work budget or the first/last mutation
frame-count gate fails. The frame gate checks the maximum as well as
median/p95/p99, so a rare observation beyond the baseline maximum requires
diagnosis even when the percentiles agree.
`--diagnostic` explicitly permits smaller exploratory runs without claiming
acceptance. Recorded frame counts describe mutation scheduling; commit and
settlement timestamps are not physical display timestamps.
The hardening pass adds a separate measured completion interval, from
`turn_end` dispatch through activity removal and settled mutations. Its
commit mark waits for activity removal rather than accepting an earlier
activity tick. Completion samples are never pooled with streaming updates.
The default streaming mode records one diagnostic completion per side per
browser. The [separate completion study](RESPONSE-PRESENTATION-FOLLOWUP.md#completion)
used `--completion-repeats 50` to measure repeated turns after a settled
prefix and a final live update. The completion budget remains unmet.

`--baseline-stylesheet` substitutes one entry stylesheet before navigation
and records its resolved path and hash. It requires `--diagnostic`; a
stylesheet-isolation experiment cannot certify the exact product comparison.
Run directories with an existing metadata record cannot be overwritten.

`scripts/analyze-response-presentation.ts` recalculates the committed archive
without a browser or temporary scripts. The checksum, original point
estimates, deterministic resampling method, and changed rare-frame check
are described in [the hardening record](RESPONSE-PRESENTATION-HARDENING.md).
`--all-traces` retains every measured run for diagnosing a tail observation;
the default retains the first measured trace for each side and condition.
Trace files are written after the timed interval, with identical browser
instrumentation in either mode.

Acceptance now requires full trace retention and the independently launched
browser-pair design. The default is forty fresh pairs, with three warmups
per build inside each pair, a recorded seeded shuffle balancing page creation
and measurement order, and fifty measured updates per build. Uncertainty
resamples complete pairs within the four order cells and recomputes pooled
quantiles. Browser/renderer identities accompany every pair. The acceptance
CLI refuses old fixed-page results, incomplete assignments, a changed
schedule, or reused browser identities. Before writing an analysis, it reads
each measured trace, checks the renderer against the pair record and replays
all timing fields for streaming and completion. Each batch must begin at or
after the preceding batch ends. A missing or mismatched trace
blocks analysis even if the metadata declares full retention. The page
observer supplies the mutation-frame counts separately. Historical fixed-page
studies remain descriptive even after timing correction. The causes and retained evidence
are documented in [the environment investigation](RESPONSE-PRESENTATION-ENVIRONMENT.md).

The final `turn_end` is outside the streaming samples. Completion behavior
is checked separately through the existing live-document/transcript tests
and the production diff: this feature adds no scheduling, end-state selector,
formatting pass, or regrouping. In addition to the original decorative glyph
removal, the renderer now reuses completed Markdown during streaming.
Performance and final review status remain in Phase RP of `PLAN.md`.

The completed implementation, visual/functional evidence, numerical failures,
bounded confirmations, and remaining acceptance work are recorded in
[RESPONSE-PRESENTATION-RESULTS.md](RESPONSE-PRESENTATION-RESULTS.md). The
performance requirement is currently unmet; implementation completeness and
green functional CI do not establish a timing pass.
