# Mirafold — Build Plan

## Phase RP — Opinionated response presentation (active, December 2026)

Kyle authorized the entire agreed feature on a new branch from `next`,
including autonomous implementation and verification. Branch
`feature/response-presentation` starts at `dd66015`. Execute all four Steps
under that authorization; the earlier planning-only boundary is superseded.
The target remains restrained presentation with no noticeable rendering
delay beyond a few milliseconds. Production deployment remains later.

**Latest status.** All twelve streaming conditions now pass across two
studies on identical production assets. The [completion study](docs/RESPONSE-PRESENTATION-FOLLOWUP.md)
passed five cases. Two normal-speed p99 increases exceed 3 ms and five
comparisons were skipped after identical-build checks failed. Keep PR #136
in draft. No merge or release.

**Earlier December 21 status.** The six-level design and functional verification are
complete. PR #136 remains draft. The [original controlled comparisons](docs/RESPONSE-PRESENTATION-CONTROLLED.md)
support the streaming budget in eight of twelve conditions. Identical-build
variation prevented comparison of prose at 1× and code/table at both rates.
The 4× long-response comparison missed the p99 precision requirement.
Completion latency remains uncertified. Keep the original thresholds and
all results, including [earlier fixed-page findings](docs/RESPONSE-PRESENTATION-RESULTS.md).
The [streaming optimization](docs/RESPONSE-PRESENTATION-STREAMING.md) reduces
repeated Markdown work. Local streaming medians and p99 fell in all six
diagnostics, with a code/table batch above the 5 ms limit and higher
normal-speed completion medians. In the subsequent [hosted comparison](docs/RESPONSE-PRESENTATION-STREAMING.md#controlled-comparison-with-the-original-base)
against `next`, nine of twelve conditions passed, three were skipped after
imprecise controls, and completion remains uncertified.

**Agreed target: six on Kyle's stylistic scale**, from Mirafold's current
four. Keep the existing proposed visual direction and make it a complete,
coherent improvement for regular use. The familiar shell, controls, and
workflow remain; a later eight is a separate decision after using six, not
the next automatic Step. This revision refines execution and acceptance,
not the size of the redesign.

The detailed intent, verified starting state, visual decisions, file scope,
performance method, and acceptance matrix live in
[docs/RESPONSE-PRESENTATION.md](docs/RESPONSE-PRESENTATION.md).
Investigation used local and remote `next` at
`dd66015a2ca5b2f4280ade932bb20d13c1048cdd`. An unchanged production build was
observed in Chrome with four mock scenarios at desktop and phone widths.
Existing body prose is already proportional and measured; the proposed
improvement is coherent composition across Markdown, paintings, requests,
and activity. That investigation did not measure per-update performance;
the implementation validation below records the subsequent measurements.

Authorized executable scope: response typography, spacing and widths, ordinary
request styling, activity typography, component framing, and decorative
arrival motion. Tests will deliberately revise old decorative assertions
while preserving functional checks. Reuse existing representative
fixtures; add only uncovered cases and a narrow browser performance driver
using existing tooling. Agent execution, protocol, content/order,
projection, mounted identity,
disclosure behavior, permissions, pinning, and sandbox trust remain
behaviorally unchanged. No dependency or additional model work is planned.

This is an oversized phase split into four single-pass Steps. All four are
authorized on `feature/response-presentation` from freshly synchronized
`next`; finish this branch before opening another.

- [ ] **RP.1 — Freeze the comparison and performance gate.** Goal: make
  beauty, restraint, and the few-millisecond budget reviewable. Build the
  content matrix from existing mock scenarios and a test-only browser
  timing driver. Correct screenshot font normalization before baseline
  capture so it preserves real proportional/monospace roles on both builds;
  record the starting commit, real screenshots, computed styles, density,
  and production-mode baseline. Use the same measurement setup and
  dependency versions for the baseline and candidate. Files: existing
  mock/browser harness, `server/testing/ui/visual-snapshot.ts`, new
  `server/testing/fixtures/response-presentation.ts` only for uncovered cases,
  proposed `scripts/check-response-presentation-performance.ts`, and this
  proposal.
  Done when short/long prose, Markdown/painting code and tables, mixed live
  activity, failures, and long-history cases have reproducible evidence,
  the driver separates queue wait and scripting/style/layout/paint work,
  and its unchanged control establishes measurement noise. No presentation
  change in this
  Step. Static screenshot settings must not disable motion or replace
  fonts in timed runs. Do not claim the timing target already passes.
- [ ] **RP.2 — Compose ordinary responses.** Goal: improve everyday answers
  without requiring richer agent output. Build the proposed heading and
  spacing hierarchy, neutral proportional submitted-request treatment,
  and consistent prose/rich widths for Markdown code and tables. Keep
  short answers compact, exact content intact, and actual commands
  distinct. Use one body-derived prose measure; preserve limits for nested
  Markdown. Keep requests literal and their navigation usable after glyph
  removal. Files: transcript/phone styles, minimal existing presentation
  hooks, document/browser assertions, and relevant snapshots.
  Done when desktop/phone before-and-after views show the intended change,
  headings/code/copy/links/input navigation/overflow remain correct,
  medium-length content stays within the 15% height-growth guard, and
  the scoped performance comparison stays inside the proposal's budget.
- [ ] **RP.3 — Align paintings and supporting activity.** Goal: make the
  complete output zone read as one designed document. Build consistent
  widths, headers, borders, and padding for related content, use UI type
  for natural-language activity, and remove decorative arrival motion
  from this scope. Preserve technical strings, failures, source
  attribution, Show/Hide behavior, controls, and sandbox/pin boundaries.
  Files: registry/tool/polish styles, narrow artifact overrides if needed,
  and relevant browser tests. Done when the complete content matrix works
  in dark/light and with side surfaces/pins, actions and mounted identity
  survive streaming/replay, first/mid/final response states read coherently,
  reading earlier output is not interrupted, and focused timing comparisons
  remain within budget. Quiet styling must not obscure errors or decisions.
- [ ] **RP.4 — Verify the whole design and prepare review.** Goal: prove
  visual improvement without a fidelity or performance regression. Build
  the final cross-theme/browser evidence, update the live-document and
  architecture contracts, and simplify any styling that exceeds the
  budget. Files: remaining browser/visual assertions and snapshots,
  performance records, and presentation docs. Done when functional,
  accessibility, responsive, visual, and production browser-timing gates
  pass; an ordinary explanation, code review, and tool-heavy session show
  the intended improvement in complete before/after views; typecheck/build
  and required CI pass; and a signed-off PR to `next` has received review.
  Map coverage to existing suites, adding only meaningful missing checks.
  Report source, test, and doc changes separately. Stop at the agreed six;
  a more ambitious restyle is not an unfinished item in this phase.
  PR readiness is not merge approval; production deployment remains later.

Proposed timing gate: at most 3ms incremental browser presentation work at
median/p95/p99 on recorded reference conditions; any reproducible added
cost above 5ms fails. Apply the budget per scenario and recorded condition,
including the throttled run; do not average away a failing case. Count
actual content-changing batches and verify equivalent rendered work.
No extra scheduled frame or formatting wait. Report worst observations
and measurement noise; do not claim a universal device guarantee or
mistake animation duration for CPU
time. Full criteria and limitations are in the proposal.

Planning record, December 19: only this plan, the new presentation proposal,
and coordination status were changed. No product code, configuration,
tests, dependencies, or branch state were changed for the redesign.
Refined after Kyle selected six: fixed the stylistic finish line, moved
font normalization before baseline capture, specified realistic-use and
density checks, and made fixture reuse and the bounded comparison method
explicit. Implementation was unstarted at the time of that planning record.

Implementation record, December 20: the agreed presentation is implemented.
Production changes comprise five stylesheets and removal of the ordinary
request's decorative glyph; no runtime dependency, rendering scheduler,
protocol, projection, or agent execution change was added. The 44rem prose
measure aligns headings and text paintings while allowing direct Markdown
code/tables to share the 1160px technical maximum. Ordinary requests and
activity labels use proportional type; technical strings retain monospace.

Typecheck and production build pass. The permitted unit run passes 1,378
cases; four new timing-analysis cases also pass. Ten dotenv-related or
repository-inspection unit files remain excluded locally. Forty-five
relevant browser cases pass across document composition, native paintings,
disclosures, follow-tail, input navigation, phone behavior, transcript
fidelity, and workspace links. The new two presentation cases and the
adjusted phone-navigation fixture pass three consecutive unchanged runs.
Chromium, Firefox, and WebKit pass the existing browser matrix; all eight
visual cases pass against nine inspected updated PNGs. The isolated
integration run recorded 154 passing cases before SIGTERM interrupted it;
the unfinished filesystem-watch file and remaining files pass all 25 cases
in a separate run (one case overlaps). Two dotenv-related integration files
were excluded locally. No product fix was inferred from that interruption.

Fixed-content before/after measurements preserve exact text and stay within
the 15% content-height guard: desktop explanation +2.26%, review +4.97%;
phone explanation -1.37% to -1.42%, review -0.33% to -0.36%. The corrected
font normalization preserves proportional and monospace roles. System-font
and normalized screenshots were inspected for full responses and activity.

Test review proved and repaired a hidden-error assertion gap, verified the
budget gate rejects forced success, and corrected the phone fixture's
scrollback premise: six compact turns provided only 83px of scroll range,
so eight turns are needed for its unchanged earlier-response assertions.
Independent review also required a separate frame-scheduling gate; first
and last mutation frame counts now participate in failure status. The final
independent follow-up found no further blocking test issues. Streaming
timings exclude `turn_end`; completion fidelity is checked separately by
source inspection and the document/transcript tests.

All twelve initial timing conditions and the bounded confirmations are
complete. Unthrottled long prose passes after sixty matched pairs; its p99
difference is -0.943ms with uncertainty upper bound +1.899ms. Mixed paintings
pass after forty pairs, with p99 +0.302ms and upper bound +2.669ms. All other
unthrottled numerical gates pass, although code/table tail precision remains
unresolved. At 4×, prose, history, and tools pass numerically; tools' p99
precision remains unresolved. Long prose, code/tables, and paintings fail
the 4× tail gate. First/last mutation-frame percentile gates pass, but one
4× code/table candidate update takes two frames where its baseline samples
take one; the outlier and its unverified cause remain in the record.

The fixed 4× long-prose confirmation still fails. Pooling its two complete
blocks gives median/p95/p99 differences +0.851/+2.296/+37.015ms, with p99
uncertainty spanning -0.484 to +93.832ms. The matching unchanged-build control
also triggers the selected per-batch alert and cannot resolve the tail budget.
Thread-clock diagnosis shows waiting within individual outliers but does not
establish the cause of the population difference or clear the candidate.
No speculative product edit or weaker threshold was introduced. Repeating
the same matrix until it passes is not the next step.

The [validation record](docs/RESPONSE-PRESENTATION-RESULTS.md),
[measurement index](docs/response-presentation-measurements.json), and
compressed raw measurements preserve original failures, independent
confirmations, controls, uncertainty, build identities, and limitations.
The extra seven-theme screenshot/overflow/accessibility review passes.
The phase remains unchecked because its performance requirement is unmet.

CI on `a19b1693c45c9c015163f122a781bef110e0f67a` is fully green:
[CI run 50649188466](https://github.com/mirafold/mirafold/actions/runs/50649188466)
passes 1,516 unit, 199 integration, 174 browser, and 11 browser/visual cases,
plus typecheck, production builds, consumer package checks, and notices.
Agent compatibility and DCO also pass. Automated review completed without
findings on the same commit. CI exposed one additional obsolete composer
glyph assertion; the correction preserves all input behavior checks and
passes locally as well. [PR #136](https://github.com/mirafold/mirafold/pull/136)
remains draft for performance acceptance. No merge or production deployment
occurred.

### RP hardening pass — authorized December 20

Kyle requested the focused follow-up audit on the existing branch. Modify
the timing helper/driver and their tests; create repository-owned saved-data
analysis tooling and targeted rendered security checks where existing tests
do not protect the observed class. Update this plan and validation record.
Production behavior, dependencies, the styling target, and the 3ms/5ms
budgets stay unchanged unless a demonstrated cause justifies a scoped fix.

- [x] **RP.H1 — Audit measurement and preserve reproducibility.** Prove the
  rare-frame gap, make it require review, time completion separately, and
  recalculate the archived comparisons from repository-owned tooling.
- [x] **RP.H2 — Diagnose the remaining performance findings.** Inspect the
  retained traces and use bounded, declared diagnostic comparisons. Preserve
  failures and controls; do not repeat the original matrix until it passes
  or replace the elapsed-work requirement with a different clock.
- [x] **RP.H3 — Verify security and tests, then obtain cold review.** Exercise
  hostile Markdown through the real renderer, falsify the relevant guards,
  check the changed files' publishing/CI/dependency exposure, run the required
  checks, and have a fresh reviewer examine the completed changes. Keep the
  PR draft if any performance requirement remains unresolved.

Starting evidence: HEAD `04f2fa1` has green full CI and code review. The
focused timing/Markdown baseline passes 18 tests. A direct probe shows the
existing frame gate returns true for 999 one-frame updates and one two-frame
update against 1,000 one-frame baseline updates. The recorded code/table 4×
outlier is run 11, batch 21: its DOM commit occurs 200.323ms after dispatch,
after two observed animation frames. Its cause is not yet established.

December 20 hardening status: H1 and the bounded investigation in H2 are
complete in source commit `7161510`. The frame gate now detects the rare
outlier; completion has a separate diagnostic interval; content comparisons
preserve literal glyphs; and repository-owned analysis reproduces the saved
point estimates. Four fixed stylesheet-isolation diagnostics retain 3,200
streaming updates and 64 completions. Their uncertainty remains too broad
to attribute a specific CSS cost or satisfy acceptance. H2's diagnostic work
is complete, not the performance requirement; RP.1–RP.4 remain unchecked.
The [hardening record](docs/RESPONSE-PRESENTATION-HARDENING.md) retains the
findings, falsification evidence, diagnostic limits, and remaining work.
H3 is complete: focused tests, source cold review, final evidence/documentation
review, and automated review pass. [Full CI on `7161510`](https://github.com/mirafold/mirafold/actions/runs/50672473230)
passes 1,521 unit, 199 integration, 177 browser, and 11 cross-browser/visual
cases, plus typecheck, builds, package-consumer checks, and notices. Agent
compatibility and DCO pass. The five presentation browser cases passed three
unchanged local runs; deliberate mutations demonstrated the repaired tests
catch their named failures. The dependency audit reports zero advisories
across 481 dependencies. No production optimization, dependency change,
merge, or production deployment was made in this pass. PR #136 stays draft
until the original performance acceptance requirements are satisfied.

### RP performance investigation — authorized December 20, 23:09 UTC

Kyle requested the next work needed to establish a trustworthy performance
comparison. Starting state is `c2afa65`, with green functional CI and the
unresolved findings above. The existing production browser driver and both
isolated builds remain available. Reported host load is now 0.77 on eight
logical CPUs, versus 13.49 during the previous diagnostic; this observation
does not itself establish adequate timing precision.

- [x] **RP.P1 — Characterize the environment and investigate timing.** Begin
  with an unchanged candidate/candidate long-response control at 4× CPU
  throttling: three warmups, twenty matched pairs, fifty updates per run,
  all traces retained, followed by the existing whole-run uncertainty
  analysis. For identical builds require both comparison directions to pass
  the unchanged 3ms/5ms work and frame gates, with all three uncertainty
  intervals contained in [-3ms, +3ms], before using this environment for an
  acceptance comparison. This prevents a large negative control difference
  from being mistaken for precision. Retain failures. If the control is sufficiently
  precise, compare `next` and candidate on the affected conditions, with
  matched controls and completion recorded separately. If it is not,
  diagnose the measured variation and evaluate a distinct, justified setup;
  do not repeat runs until one passes. Change production code only after
  observing a cause, then verify the class and obtain independent review.
  Save the plan, measurements, analysis, conclusions, and any remaining
  limitation. No merge or production deployment is part of this step.

Initial file boundary: update this plan and the evidence documents; create
new retained measurement records. The first control uses the existing
benchmark without executable changes. Any later instrumentation or product
change must be justified by an observed finding before it is made.

The quiet local control completed all twenty pairs and failed: p50/p95/p99
differences +0.201/+6.961/+8.555ms; p99 uncertainty [-41.417,+53.371]ms;
matching one-frame summaries. Its two inspected largest scheduler callbacks
also have large recorded thread durations, so scheduling delay alone is not
an established explanation. No baseline/candidate comparison was run in
that environment after calibration failed.

The distinct second setup is an explicitly triggered GitHub Actions job on
a fresh standard Ubuntu 24.04 runner. Scope is long-response at 1× and 4×,
with an identical-build control before and after any attempted comparison,
on the same runner and at the same rate. Builds and installs finish first.
Freeze explicit baseline/head commits, retain every result, and record a
blocked comparison as not measured. This creates a bounded opt-in workflow
and a single-run analysis CLI, extends the existing analysis helper/tests
for symmetric control checks, and adds the CLI to typecheck. It does not
change product code, packages, or acceptance thresholds. Independent method
review required the workload-matched surrounding controls and frozen commits.

December 20 outcome: the bounded investigation is complete; acceptance is
not. [Hosted run 50696746957](https://github.com/mirafold/mirafold/actions/runs/50696746957)
collected the declared long-response controls at 1× and 4×. Both passed
the original numerical/frame gates in both directions, but p99 intervals
[-4.608,+6.940]ms and [-7.994,+3.939]ms exceed the ±3ms calibration limit.
Both baseline/candidate comparisons were explicitly not measured. Together
with the local control, the new archive retains 6,000 streaming observations
and 120 separate completions. The [environment investigation record](docs/RESPONSE-PRESENTATION-ENVIRONMENT.md)
contains the raw-data index, precise limits, and next-study cost projections.
No product optimization was made. Benchmarking was paused after these two
calibration experiments; applying the debugging stopping rule to them was
too broad, as acknowledged to Kyle. He explicitly requested continuation.
RP.1–RP.4 remain unchecked and PR #136
remains draft. Source `0779ec3` has green full functional CI and automated
review; the performance investigation correctly has a failed-calibration
status. It must not be reported as all checks green.

- [x] **RP.P2 — Increase calibration precision, then follow the evidence.**
  Run one declared 100-pair long-response control at each of 1× and 4× on
  fresh hosted runners, retaining three warmups and fifty updates per run.
  This study is control-only: no automatic build comparison, no relaxed
  threshold, and no reruns selected for a pass. Modify the existing opt-in
  workflow and evidence documents; the initial study keeps production code
  and the measurement driver behaviorally unchanged. Archive every result. If controls
  establish precision, proceed to baseline/candidate comparisons with
  surrounding controls. Otherwise diagnose the measurement variation and
  correct its demonstrated cause. A confirmed product slowdown calls for
  profiling and a narrow optimization; simplify a costly visual treatment
  if needed to retain the design within budget. Neither more repetitions
  alone nor calibration success establishes feature acceptance. Continue
  under Kyle's existing authorization; no merge or deployment is included.

During RP.P2, retained traces established a measurement defect: the named
event whitelist omitted independent garbage collection, callback dispatch,
and hit testing. Hosted 4× side 0/run 15/batch 5 records 35.073ms under the
old metric but 61.740ms when all recorded main-thread complete scopes are
clipped and unioned. This is an accounting defect, not attribution of a
product regression. Timing version 2 counts all such scopes; its `script`
field is residual main-thread work. These are elapsed durations, not literal
CPU time. Marker uniqueness, phase and thread identity are checked.

The new trace-recalculation CLI preserves originals, requires every measured
trace, reproduces all legacy fields exactly, then derives version 2 totals
and carries forward the browser's mutation-frame counts. The acceptance CLI
refuses legacy totals. Historical reports stay intact; records lacking full
traces cannot be silently converted. Thirteen focused tests pass, and an
independent reviewer confirmed four deliberate regressions are caught.
Product code, dependencies, rendering behavior and thresholds remain
behaviorally unchanged. The 100-pair study retains full traces, so correcting
its accounting does not require rerunning the browser.

The 100-pair normal-speed control now passes under timing version 2:
differences +0.154/-0.223/-0.756ms; whole-run intervals
[+0.047,+0.238], [-0.706,+0.145], and [-1.410,-0.081]ms. Both directions
pass the unchanged work/frame checks and precision limit. All recorded
mutation-frame counts are one. These describe the fixed-instance samples;
the sampling finding below prevents using this result for acceptance.

- [ ] **RP.P3 — Compare the complete normal-speed workload set.** Run one
  fixed comparison of `next` against the candidate for prose, long response,
  history, code/table, tools, and paintings at 1×. Each fresh runner uses
  timing version 2 and its own before/after identical-build controls, with
  100 matched pairs, three warmups and fifty updates per block. A failed
  pre-control skips that workload's comparison; every attempted comparison
  retains its post-control. Keep every result, with no retry-for-pass or
  threshold change. The long-response projection is about 48–51 minutes
  for three blocks plus setup/analysis; six jobs run independently in
  parallel, and other workloads may differ. Throttled and completion
  acceptance remain separate. This is authorized continuation of the
  presentation verification, not a merge or deployment.

RP.P3 update: run `50705108616` was canceled during all six pre-controls,
before any A/B step began. The completed 100-pair 4× control reveals a
second measurement defect: every paired-run median difference is positive
despite identical builds. Corrected pooled differences are
+11.189/+22.507/+23.550ms; p99 interval [+20.108,+27.359]ms. Build assignment
was fixed to one persistent page/context, while surrounding controls used
different browser instances. Repetition within that pair cannot estimate
between-instance variation. The passing 1× numerical control therefore does
not establish an unbiased comparison pair. Its historical result is retained,
with that interpretation corrected; no styling acceptance follows.

The independently reviewed replacement uses **forty independently launched
browser pairs per block**, with three warmups per build inside every fresh
pair and fifty measured updates per build. Shuffle one recorded schedule
containing ten of each creation-order/measurement-order combination. Warmup
order follows a balanced factor and alternates. Resample ten whole pairs
within each of the four cells, preserving both builds and all updates, then
recompute pooled quantiles. Refuse incomplete/unbalanced assignments or
repeated browser process identities. The analysis CLI must reject the old
fixed-page design for acceptance, including recalculated timing-version-2
records. Fresh launches do not guarantee quiet host conditions; calibration
remains mandatory. Thresholds and product code remain behaviorally unchanged.

Implementation is complete in `presentation-sampling.ts`, the existing
driver and analysis helpers/CLIs. A four-pair, five-update local diagnostic
verified four browser and eight renderer identities; it cannot certify
performance. Nineteen focused tests cover the timing and sampling rules,
within-cell uncertainty and partial setup cleanup. Acceptance also requires
full-trace retention and an exact match to the declared seeded shuffle.
Independent review verified the archived original/corrected data and found
the cleanup and test gaps addressed in this implementation. Six deliberate
regressions fail the repaired suite, which passes after restoring source;
typecheck and the post-extraction four-pair lifecycle smoke also pass. The new
calibration index retains 20,000 new observations/400 completions plus the
overlapping 24,000 corrected observations/480 completions, CPU profiles and
canceled-job manifests. RP.P2's bounded study and diagnosis are complete;
the feature's performance acceptance is not. Next run one declared
40-pair control-only study at
each rate on fresh hosted runners. The 100-pair runtimes project roughly
25/33 minutes of timed runs before new-launch/setup overhead, not a precision
guarantee. Only after calibrated evidence should normal or throttled
comparisons resume. Interrupted controls and all original/corrected results
remain evidence, never selected out to obtain a pass.

The declared forty-pair calibration is running as `50708132884` on frozen
source `5c6785e`, one long-response job at each rate. Automated PR review
then found that the existing completion E2E invokes a one-run diagnostic,
which the new unconditional four-cell schedule rejected before measurement.
That exact failure was reproduced. Diagnostic mode now permits a partial
shuffled schedule; acceptance still requires all four balanced cells. The
unchanged targeted completion E2E passes, all twenty focused tests pass,
and typecheck passes. The forty-pair study's accepted sampling path is
behaviorally unchanged by this compatibility repair and continues; it is
not restarted to seek a passing result.

The forty-pair 1× control completed successfully on an Intel Xeon 6975P-C
runner with the exact candidate assets, forty unique browser processes and
eighty renderer identities. All eighty traces reproduce 4,080 saved windows
(streaming plus separate completion); stratified analysis reproduces exactly.
Median/p95/p99 differences are -0.010/-0.079/+0.137ms, with p99 interval
[-0.597,+0.872]ms; both directional work/frame/precision checks pass. This
supports proceeding to the declared six normal-speed comparisons, each with
its own before/after controls and forty independent pairs per block. The
`presentation-comparison-1x` label was applied to frozen head `29c1a29` for
that single study; no styling acceptance follows from the control alone.
The 4× calibration remains in progress. Full functional CI on `29c1a29`
passes 1,532 unit, 199 integration, 177 browser and 11 cross-browser/visual
cases, plus compatibility and automated review.

The 4× forty-pair control also completed, with the same CPU model and browser
but a separate runner. It fails only uncertainty: differences
-0.054/-0.299/+0.560ms, p99 interval [-1.793,+3.337]ms. Both directional work
and frame gates pass, all mutation-frame counts are one, and the complete
trace/identity/analysis reproduction passes independent review. The new
independent-pair archive retains all 8,000 streaming observations and 160
completions from both controls. Full trace ZIPs are copied with verified
checksums into the umbrella project's `.cache/core-response-presentation-evidence/`
alongside the earlier hosted and local diagnostic archives.

- [x] **RP.P4 — One larger independent 4× calibration.** Run one fresh,
  fixed eighty-pair long-response control at 4×, twenty pairs per order cell,
  with the same per-pair warmups, fifty updates, retained traces and unchanged
  gates. Keep the failed forty-pair study separate; no pooling, favorable
  subset, early stopping or automatic further calibration attempt. The
  observed p99 interval half-width is 2.565ms; rough inverse-square-root
  scaling suggests about 66 pairs for a 2ms half-width. Eighty allows some
  margin, not a precision guarantee. The measured 26m14s forty-pair collection
  projects 52m28s for eighty, roughly 55 minutes plus queueing. Modify only
  the opt-in workflow's explicit CPU/pair dispatch choices and evidence/docs;
  product source, sampler and thresholds remain behaviorally unchanged.
  Independent review approved this bounded design. A passing control only
  supports proceeding to separately controlled comparisons; it never certifies
  the styling. The six normal-speed comparisons continue on frozen `29c1a29`
  in run `50711366788`.

RP.P4 was dispatched successfully with `cpu_rate=4`, `pairs=80` and
`study=calibration` as run `50712595331`, on frozen source
`b4e32fb00dc6d560841dfb912521605340078438`. It has one 4× long-response job.
The direct dispatch works on this registered feature-branch workflow;
no default-branch merge or additional label was needed. Independent review
verified the final workflow choices, all 254 new source hashes, both control
analyses and sixteen local trace ZIPs. Automated review of `b4e32fb` reported
no major issues. Collection and the six normal-speed comparisons continue.

Normal-speed run `50711366788`: history, paintings, long-row and tools
passed their own pre-controls and began baseline/candidate collection.
Prose and code/table completed their controls but failed only precision;
both work/frame gates pass in both directions, and their A/B/post-control
steps were explicitly skipped. Prose (AMD EPYC 9V45) records differences
-0.015/-0.100/-2.443ms with p99 interval [-3.313,-0.638]ms, reverse upper
+3.316ms. Code/table (Intel Xeon 6973P-C) records +0.038/-0.040/+0.412ms,
p99 interval [-3.347,+3.981]ms. These identical-build differences do not
establish styling regressions. Both full trace artifacts are retained locally
and are under independent review; no repeat of these failed controls has
been started. The four comparisons and the declared eighty-pair 4× control
continue.

- [x] **RP.P5 — First diagnostic comparisons for skipped workloads.**
  Run the existing driver locally at 1× for prose and code/table, as two
  sequential invocations: twenty independently launched pairs per workload,
  three warmups per side inside each pair, fifty updates and all traces.
  Use explicit `--diagnostic` with exact frozen baseline/candidate assets.
  This is the first A/B collection for these skipped workloads, not another
  control attempt. No sampler/product change, stylesheet substitution,
  pooling with hosted runs, or performance-acceptance claim is permitted.
  Keep both complete results, favorable or unfavorable, and stop after these
  two invocations. A corrective change still needs a demonstrated mechanism;
  numerical differences alone do not identify one. Local load was 1.89 on
  eight logical CPUs and 60-second CPU pressure 0.00% before preparation;
  this helps collection but does not establish calibration. Driver/helper
  bytes and actual built asset hashes match the frozen sources. Estimated
  runtime is roughly thirteen minutes per workload before local-machine
  variation. During each collection, avoid local builds, bulk archive
  analysis and reviewer work; perform hosted-result validation between
  invocations. Independent review approved this bounded diagnostic scope.

RP.P5 prose finished all twenty pairs. Streaming differences are
-0.070/-0.468/-0.614ms, all streaming mutation-frame counts one. These are local
diagnostic estimates, not acceptance. Separate completion p95/p99 differences
are +9.336ms from twenty observations per side, with candidate maximum
16.859ms versus baseline 7.523ms. Independent trace review found garbage
collection within that outlier, after the completion mutation; no
presentation-induced allocation regression is established. Hosted
normal-speed long-row, history, paintings and tools completed with passing
before/after controls and passing comparisons. Prose and code/table remain
unmeasured in that hosted study because their pre-controls failed precision.

RP.P4 completed on AMD EPYC 7763: differences +0.461/-0.397/+0.502ms,
p99 interval [-2.658,+2.715]ms, with both directional gates and precision
passing. Independent review reproduced all 160 traces / 8,160 windows and
the full analyses, verified eighty distinct browsers / 160 renderers and
twenty pairs per order cell. Artifact `17404261883` has SHA-256
`50fdc43470975c4b4157b479125f238e06d798613f0a420022f7d3b01db77dc0`
and is retained in the local evidence cache. This validates that recorded
control, not the styling or completion latency.

- [x] **RP.P6 — One controlled throttled comparison study.** After verifying
  the completed eighty-pair calibration's retained evidence, run one fresh
  six-workload comparison at 4×, eighty independent pairs per block, twenty
  per order cell, three warmups per side inside each pair and fifty updates.
  Every workload must pass its own pre-control before A/B collection; every
  attempted comparison must retain its post-control. Preserve all failed,
  skipped and completed results; no automatic repeats or cross-study pooling.
  The eighty-pair calibration took 67m39s, projecting 3h22m57s for three
  blocks before setup/analysis. Increase only the manually selected
  eighty-pair comparison job timeout from 180 to 240 minutes; leave other
  jobs at 180. This is an execution allowance, not a change to performance
  limits. Product source, driver, analysis and sample thresholds remain
  behaviorally unchanged. Completion remains separately diagnostic.
  Independent review approved this bounded scope and workflow change after
  reproducing the larger calibration. YAML parsing and all nine timeout
  selection combinations pass; no new functional suite is needed for this
  execution-time allowance alone.

RP.P6 dispatched successfully as run `50722142470` on frozen source
`f1572da23bc57ce2c32704a2d7354f8ed0b3ec81`. All six cases are preparing or
collecting their pre-controls. RP.P5 prose has been independently reproduced;
the completion outlier contains garbage collection after the completion
mutation, without evidence of a presentation-induced allocation regression.
No product change follows. Full normal-speed trace and analysis reproduction
completed, and independent review verified both new archives and the narrative
record before the second local diagnostic starts. Both archive reanalyses
reproduce their numerical summaries. Performance acceptance remains open.

RP.P5 code/table completed its twenty pairs and independent trace review:
differences -1.654/-2.877/-5.355ms, intervals [-2.273,-1.024], [-4.702,-1.185]
and [-11.850,+2.337]ms. No recorded numerical, uncertainty-upper-bound or
frame check fails; p99 improvement is not established. Completion differences
are -0.335/+0.219/+0.219ms. The 4.477ms largest separate-batch median increase
remains below the unchanged 5ms limit. Both declared local diagnostics are
complete, their original traces retained locally, with no repeats scheduled.
They do not replace the failed hosted controls or establish acceptance.

- [x] **RP.P7 — Accurate archive-method descriptions.** Independent review
  found that `scripts/analyze-response-presentation.ts` unconditionally says
  original intervals came from historical Python draws, even for archives
  produced and exactly reproduced by the current TypeScript implementation.
  Replace only that generated explanation with method-neutral wording and
  refresh affected derived reports. Preserve all numerical records, archived
  inputs and acceptance decisions. Verify representative historical/current
  archive CLI outputs and exact equality of every report field other than
  the explanation, then cold-review the change. No new product feature,
  sampling change, acceptance rule or benchmark collection is needed.

RP.P7 passed fresh cold review. Both representative CLI checks reproduce their
saved records; all seven existing derived reports preserve every other field.
The isolated repository-required typecheck passes in 22.93s. Local diagnostic
archive review verified all 135 source hashes, 138 ZIP members, both complete
analyses and the GC diagnosis. Full CI on `de9abd8` passes 1,532 unit, 199
integration, 177 browser and eleven cross-browser/visual cases, plus agent
compatibility and automated review. The earlier `f1572da` CI was superseded
and canceled by the next push, not reported as passed. RP.P6 was still
running on its independently frozen `f1572da` source at that checkpoint.

**RP.P6 completed December 21.** [Run 50722142470](https://github.com/mirafold/mirafold/actions/runs/50722142470)
passed for prose, history, tools and paintings. Code/table compared identical
builds only. Its p99 interval [-8.573,+6.021]ms exceeded the ±3ms control
limit. Long response passed both controls and measured +0.896ms at p99.
Its upper bound of +3.320ms exceeded the 3ms limit. The long-response
completion p95 difference was +3.592ms with only eighty observations per
side. No causal regression was established. The [4× archive](docs/response-presentation-controlled-4x-index.json)
retains every outcome, 128,000 streaming updates and 2,560 completions.
All six original ZIPs match GitHub's sizes and SHA-256 digests in the local
evidence cache. No repeat, pooling or production change followed.

- [x] **RP.P8 — Verify retained traces before accepting a run.** The
  [review finding](https://github.com/mirafold/mirafold/pull/136#discussion_r4996134003)
  reproduced on `1d46a6f`. A copy of the passing normal-speed history
  comparison with no trace files still passed because the CLI trusted
  `allTraces` and read only metadata, pair records and samples. The CLI
  now requires each measured trace, verifies its renderer and reproduces
  the recorded timing fields for streaming and completion before analysis.
  Browser-observed frame counts remain separate. The new test covers missing
  files, malformed events, a swapped renderer, a mismatched completion and
  an intact run. The test failed against the original analyzer.
  Independent review reproduced another gap when 51 batches reused one
  time interval. The shared timing reader now rejects overlapping and
  out-of-order windows, including the final completion. The second regression
  test failed on the original reader. The minimum gap across 128,000 real
  transitions was 597 microseconds. A second review showed that moving a
  whole batch to another thread could pass the per-batch checks. The CLI
  and regression test now require one renderer thread throughout each trace.
  All 522,240 markers match the recorded renderer and a single thread per
  trace. Valid measurements, statistics, limits and production code remain
  behaviorally unchanged.

- [x] **RP.P9 — Reduce repeated work in a growing response.** Kyle requested
  the performance investigation and measured optimization on December 21.
  Baseline `2c4ba8d` renders every changed assistant row with ReactMarkdown.
  An isolated Chrome probe recorded 823,255 parser input characters for
  19,058 final characters in 50 long-response updates. The code/table
  workload presented 1,275 top-level fences for highlighting while growing
  to 50. Even prose initialized the highlighter 50 times.
  Reuse completed top-level Markdown only where earlier blocks cannot
  change, and avoid repeated highlighter setup and tokenization. Keep one
  bounded cache per transcript. Use the existing Markdown engine, URL and
  component policies and DOM hierarchy. Compare with the original renderer
  throughout streaming, including reference definitions and incomplete
  constructs. Verify parser work, code copy, links, mounted identity and
  production browser timings. Keep the original 3ms/5ms limits, separate
  completion observations and controls. No automatic reruns, styling
  changes, changes to scheduling, merge or deployment.

  Compare two distinct development builds with `2c4ba8d` locally. The
  second adds memory retention safeguards and preserves unknown-language
  diagnostics after review. For each build, measure prose, long responses
  and code/table at 1× and 4×, four fresh balanced browser pairs, one
  warmup per side and fifty updates. Retain all traces. These observations
  isolate the effect of the renderer work and cannot certify the redesign.

  The new implementation and [measurement record](docs/RESPONSE-PRESENTATION-STREAMING.md)
  cover both builds. The final version parses 5,808 characters during the
  fifty long-response updates and avoids parsing on completion in the probe.
  Review found retained V8 substrings, grammar state and lost diagnostics.
  The corrections passed fresh review, 38 focused tests, 26 browser cases,
  typecheck and build. Both local trace archives reproduce all 4,896 timing
  windows. The design, scheduling and lockfile remain unchanged.

- [x] **RP.P10 — Measure the new renderer against the original base.**
  Previous controlled results describe the earlier JavaScript bundle.
  Use one manual comparison on the new production build against `dd66015`.
  For each of six workloads at 1× and 4×, use the workflow's default forty
  pairs per block, three warmups per side, fifty updates and all traces.
  This yields 2,000 updates per side and forty separate completions per
  measured block. Use the original thresholds, including precision checks in
  both directions for the identical-build controls before and after each
  comparison. A failed pre-control skips its comparison. Even the previous
  eighty-pair study left some cases unresolved. Retain all outcomes without
  pooling or automatic repeats. Completion certification remains separate.

  [Run 50925430324](https://github.com/mirafold/mirafold/actions/runs/50925430324)
  on `35669ef` completed. All nine measured comparisons passed both controls
  and the original streaming limits. Tools at 1× and code/table and history
  at 4× failed initial control precision, so those comparisons were skipped.
  The 4× long-response median fell from 56.191 to 13.420 ms. Its separate
  completion p99 increased 3.437 ms with forty observations per side.
  [Full results](docs/RESPONSE-PRESENTATION-STREAMING.md#controlled-comparison-with-the-original-base)
  include both archives, covering all 120,000 updates and 2,400 completions.
  All functional checks passed. Overall performance acceptance remains open.
  No further collection, merge or production deployment is scheduled.

- [x] **RP.P11 — Resolve the three unmeasured streaming comparisons.**
  Kyle requested the remaining investigation and a merge into `next` if
  it shows no meaningful regression. The prior forty-pair controls on
  `35669ef` had p99 intervals reaching −3.013 ms for tools at 1×, +6.871 ms
  for code/table at 4× and −4.545 ms for history at 4×. They compared
  identical builds only. Run one fixed comparison of just those three
  cases against `dd66015` with 120 independent browsers per block, thirty
  per order cell.
  Tripling the number of independent draws should improve precision but
  cannot guarantee it. The previous 4× history pre-control took about
  thirty minutes, projecting about 270 minutes for three larger blocks.
  Use a 330-minute job limit for this opt-in study. Preserve the original
  sampling, three warmups, fifty updates, both controls, full trace replay
  and thresholds. Keep prior failures separate. No automatic repeat,
  pooling, product change or release. Completion requires separate evidence.

  [Run 50961690973](https://github.com/mirafold/mirafold/actions/runs/50961690973)
  completed on frozen `0bdc141`. All three comparisons and six controls
  passed. The 4× code/table p99 fell 84.243 ms, history fell 25.795 ms
  and normal-speed tools fell 4.488 ms. These results apply to the same
  production assets as RP.P10. The single completion per stream remained
  diagnostic, including a 4× history p99 increase of 9.373 ms.

- [x] **RP.P12 — Measure completion separately at each rate.** The original
  driver observes one completion per side per browser. With forty samples
  per side, p99 was the maximum. The largest positive change was +3.437 ms for
  long responses at 4×. Add a separate completion mode to the existing
  driver, replay analyzer, regression tests and opt-in workflow. Keep
  production assets unchanged. Run one study against `dd66015` for all six
  workloads at 1× and 4×. Require the same thresholds, independently passing
  surrounding controls, balanced page order and full trace replay.

  Per block, launch forty browsers with two pages each. Use three warmups
  per side, starting with a full fifty-update stream as the content
  reference. For each of fifty measured completions per side, send the
  original setup and first 49 batches in order, wait for a settled prefix,
  then trace the final live update and real `turn_end` separately. Match
  rendered text against the full reference. This isolates completion for
  equivalent content after a settled prefix. It cannot duplicate the
  memory history of fifty separately painted updates. Retain and replay
  both windows of every turn, reject duplicate or reordered turns and
  resample whole matched browsers within the four order cells. The 2,000
  completions per side do not constitute 2,000 independent browser launches.
  No pooling with streaming results, repeat or automatic fallback.

  Local diagnostic runs matched content on all six workloads at normal
  speed and on history, long responses and code/table at 4×. Slowest
  observed average spacing between turns on the same page was 1.96 s in
  the throttled history probe. That projects about 196 minutes for three
  blocks plus warmups, launch and analysis. Allow 330 minutes per job.

  [Run 50962862693](https://github.com/mirafold/mirafold/actions/runs/50962862693)
  completed on `d635c0b`. Five cases passed. Five controls failed before
  comparison. Code/table and long responses at 1× exceeded the completion
  budget with both surrounding controls passing. Their p99 changes were
  +4.461 and +3.612 ms. Chrome recorded more garbage collection after
  indicator removal. The time to that mutation changed by −0.686 and
  +0.016 ms at p99. The separate allocation probe found no common increase
  in application allocation at completion. The [follow-up record](docs/RESPONSE-PRESENTATION-FOLLOWUP.md)
  preserves the failed checks, controls and diagnostic limitations.
  Measurement is complete. Acceptance remains open.

### December 22 review of PR #136

Streaming analysis accepted synthetic traces with a repeated renderer,
overlapping measurements or a reversed measurement order. Both modes also
accepted simultaneous browser pairs and identical assets as a comparison.
Both now require distinct process IDs across the block and check the
declared order within and between pairs against trace timestamps through
completion. A comparison requires different JS or CSS content. Renaming
identical assets cannot qualify. The timing windows, thresholds and
production renderer retain their existing behavior.

The parser tests now observe reuse at 65,536 UTF-16 code units, fallback
above the limit and eviction on returning to a shorter answer. The browser
tests require both nested code examples, their exact text and containment.
Removing the parser limit or either example in isolation now fails the
corresponding test. Desktop and phone Chrome checks also exercised eight
cycles of 161 requests, scrollback, live updates and session changes.

The original fully streamed 1× runs on code/table and long responses
provided only forty completions per side. At that count the reported p99
is the maximum. Neither those observations nor the earlier removal of an
activity indicator establishes that the repeated completion failures are
irrelevant to users. Keep the existing decision and PR #136 in draft.

### December 22 frame and input investigation

The [frame and input report](docs/RESPONSE-PRESENTATION-INTERACTIONS.md)
matches all 24,000 hosted completions for the two normal-speed failures
and their controls. The p99 time to presentation rose 2.527 ms on code
and tables and 0.269 ms on long responses. Those figures measure a
different interval from the failed work checks. An opaque background
reduced drawing work locally but did not consistently improve input.
Keep the measured assets and the existing budget. PR #136 remains draft.

### December 22 full-stream input diagnostic

Kyle requested an independent machine check of typing, clicking and
scrolling at completion. The existing performance driver measures
renderer work. The local input probes prefilled the first 49 updates.
Reuse the built-page setup and asset identity checks, add a separate
input driver, trace analysis and regression tests, and expose it only
as an explicit choice in the existing performance workflow. Preserve
application code and the streaming and completion acceptance rules.

At 1× on long responses and code/table, launch 36 fresh browsers per
workload. Each has three isolated pages, one on `dd66015` and two on
the same draft. Cross all six creation orders with all six measurement
orders and balance action order. After one full warmup per page, give
each action its own 50 individually rendered updates followed by
`turn_end`. Send trusted input on dispatch, verify its visible or DOM
effect and compare rendered text. Retain the time between the last
update and completion and any overlap with major or minor collection.

Compare median Chrome keydown and click durations and the time from
dispatch until scroll movement. Report both draft comparisons and the
identical-build difference, with 5,000 matched whole-browser bootstrap
draws for exploratory 95% intervals. Retain the selected trace events
for replay. This diagnostic cannot certify the p99 budget or authorize
a merge. No provider calls or change to production scheduling.

Completed December 22 on `20dc04e`.
[Run 51184701233](https://github.com/mirafold/mirafold/actions/runs/51184701233)
finished both workloads. All 648 measured interactions and both summaries
replayed. The [results](docs/RESPONSE-PRESENTATION-INTERACTIONS.md#full-stream-input-on-github-actions)
show median typing increases of 0.483–0.663 ms. Settings added at most
1.106 ms at the median, scroll at most 0.092 ms. Some individual delays
were larger. The completion budget remains open.

## Phase RD — Response disclosure controls (Kyle-directed, December 2026)

Branch `refactor/response-disclosure-controls` starts from refreshed `next`
at `933a7de`. Kyle requested planning and implementing inline text controls
in place of the response's small disclosure carets.

Verified starting state: `OutputZone.tsx` owns `ThinkingBlock`,
`ToolActivityGroup`, and `SubagentDeck`; `ToolBlock.tsx` owns individual
calls and the native `details` element for original edit input. Tool and
activity headings use triangle glyphs; reasoning uses a star and a
"Thinking" label. Opening routine activity currently reveals calls and
interior reasoning behind additional closed controls. Explicit choices are
already keyed by wire identity in the per-session disclosure store.

Modify those existing components, their transcript/tool styles, and the
affected browser tests. Add regression coverage for labelled controls and
group expansion; no new package or application subsystem is needed.
Keep agent execution, protocol, projection/group membership, session-storage
format, edit previews, command outcomes, error defaults, and retained output
behaviorally unchanged. This phase does not change folder-tree/navigation
carets, add a global disclosure setting, or introduce a separate panel.

- [x] **RD.1 — Label the inline controls.** Use Show/Hide reasoning,
  Show/Hide details for calls, routine groups and tasks (the task's title
  specifies report and activity), and Show/Hide original input for edit arguments. Preserve
  running state and readable summaries, native button keyboard operation,
  expanded state, focus visibility, and phone-sized targets. Inspect the
  current and resulting desktop/phone renderings.
- [x] **RD.2 — Open routine group contents in one action.** Once a group
  opens, untouched calls and interior reasoning are visible immediately.
  Previously saved child choices still win; each child remains independently
  collapsible, and explicit parent collapse still wins over open children.
  Task reports remain immediately visible when their own control opens;
  child tools retain previews and individual controls.
- [x] **RD.3 — Verify and prepare the pull request.** Exercise keyboard and
  touch controls, live-to-settled transitions, session switching/replay,
  retained/truncated output, errors, edit previews, and original input. Run
  typecheck, applicable unit/browser tests, build, accessibility checks, and
  inspect screenshots for desktop and phone. Update the architecture's
  disclosure contract, push a signed-off commit and PR to `next`, and address
  confirmed review/CI findings. Leave production deployment for the later
  release; merge follows the repository's explicit approval rule.

Done when response content uses labelled controls without triangle markers,
routine groups expose untouched contents on the first expansion, explicit
choices survive replay, and the verification above passes.

Completed December 19: typecheck and build pass. All 1,388 permitted unit
cases pass (ten dotenv-related or repository-inspection suites excluded
locally), including 100 focused component/projection/disclosure cases.
Twenty browser cases pass: two new desktop-keyboard/phone-touch regressions,
eight transcript scenarios, eight shell interaction scenarios, and two
native edit-preview scenarios. The affected controls pass axe checks and
horizontal-overflow checks; phone targets measure at least 44 CSS pixels.
Before/after desktop and phone screenshots were inspected. A final layout
adjustment keeps text actions beside their summaries; both new browser
cases and the affected shell interaction pass on the final build.

Executable changes are limited to the existing response components and
their styles. Test changes add `response-disclosures.e2e.ts` and update two
existing suites for direct group expansion. Documentation changes are this
phase and the architecture's disclosure contract. No dependencies were
added. Full remote CI and automated review remain PR merge gates, recorded
on the pull request rather than asserted by this local validation record.

## Phase AC — Current-agent compatibility (Kyle-directed, December 2026)

Branch `fix/agent-compatibility-2026-12-19` starts from `next` at `c2d292a`.
Kyle authorized addressing upstream compatibility before further product work.
Scope: the four existing adapters, their native protocols, render/permission/
edit/task/interrupt/resume behavior, and recurring compatibility verification.
No release or production deployment belongs to this pass.

Verified starting state: installed Codex 0.179.0, Gemini CLI 0.74.1, and
OpenCode 1.19.6; the repository pins Claude Agent SDK 0.3.353, which is current
on npm. OpenCode's upstream latest release is 2.6.5 while its `opencode-ai`
npm package remains on 1.19.6. The current Codex-generated schema differs from
the committed digest (nine notifications, additional item fields, and the
`partial_answer` message phase). The existing drift assertion lives only in
the optional live suite. These are verified interface/coverage gaps;
user-visible breakage must be reproduced before changing production behavior.

Confirmed and corrected so far:
- Codex `partial_answer` lost its phase in root and child text. Added the
  additive `partial` phase through mapper, transcript, and checkpoint schema.
  The failing regressions now pass; all 220 related unit cases passed.
- Codex authentication recovery notifications became unsupported-event
  warnings. Both now carry the engine's attributed, redacted status messages.
- The Codex v2 aggregate omits server requests. The digest generator had
  silently recorded zero approvals. It now reads `ServerRequest.json`, rejects
  empty protocol surfaces, and records the approval payload fields. Current
  digest: 19 item kinds, 88 notifications, 10 request methods. Existing
  unsupported request surfaces remain explicitly rejected, not auto-approved.
- OpenCode 1.19.6 retains a cancelled MCP initialization: the one-second
  readiness abort caused persistent HTTP 499 responses. Independent native
  probes reproduced cancellation versus successful initialization (1.77 s).
  Readiness now uses the remaining overall startup budget. All 83 unit cases
  and the native render/permission/edit/subagent/usage/resume flow pass.
- Claude SDK 0.3.353 acknowledges interruption before publishing the aborted
  result. The adapter's early `turn_end` let that late result overlap the
  next prompt, and `aborted_streaming`/`aborted_tools` became execution errors.
  Result events now own turn completion; those native cancellation reasons
  are not presented as failures. All 46 Claude adapter tests and the native
  render/edit/usage/resume/interrupt/recovery probe pass.

Expanded native probes passed render, file changes, usage, resume,
interruption and recovery on Gemini CLI 0.74.1, Codex 0.179.0 and Claude SDK
0.3.353 using isolated state and local scripted providers. Local Codex command
verification required execution outside the outer managed sandbox, which
masks Codex's required socket directory as mode 000. The disposable Codex
user explicitly selects workspace-write; an empty native config correctly
denies the fixture's file write.
Fresh cold review of the Codex delta reported no confirmed findings. The
final independent review found a native-test teardown gap: killing only the
fixture worker left Claude alive. Dedicated POSIX process groups now stop
the whole fixture tree and await drained output; its bounded descendant
regression passed independently. The corrected full diff has no remaining
confirmed review findings.

OpenCode 2.6.5 is a confirmed incompatible protocol, not merely a version
number change: `/global/health` and `/mcp` serve HTML, `/api/info` identifies
2.6.5, and `/api/mcp` returns a location-scoped data array with no injected
renderer. The v1 `OPENCODE_CONFIG_CONTENT` injection is not honored by that
API. Published v2 contracts replace message/part events with session text/tool/
execution events and make permission replies session-scoped. This requires
a transport, event mapper, configuration, provider-policy, and recovery
migration, with v1 session-history migration handled deliberately. Do not
describe v2 as compatible or auto-upgrade users into it. The current pass
must report this boundary clearly and detect unsupported startup promptly;
full v2 migration is a separate adapter redesign before claiming v2 support.
Source: https://opencode.ai/docs/build/api (checked December 19, 2026).

**Deferred redesign — OpenCode 2:** retain v1 support while implementing the
v2 transport and event mapper, file-free render injection, provider-policy
classification, session-scoped permissions, subagent attribution, interrupt
recovery and deliberate v1 history migration. Done only when native v2 probes
cover the same flows and its failures as v1. This is a full replacement of
the adapter's engine-facing contracts, so it is split from the bounded
maintenance fixes; it remains outstanding, not silently treated as fixed.
Startup now rejects the incompatible API with the supported v1 path instead
of mistaking HTTP 200 HTML for health and eventually reporting an MCP timeout.

The new `test:agents` gate is separate from model-dependent Tier 4 and runs
real pinned engines in PR CI. Weekly/manual runs compare upstream npm
versions, including the separately recorded, unsupported OpenCode 2 package.
No new application dependency was added. The test-only installations are
the engines already integrated by the product, kept in runner temporary
storage; the Linux tool installation added ten packages and measured
774,688,285 bytes in node_modules. Gemini's upstream tree prints a deprecated
`@github/keytar` notice; no new library enters Mirafold's shipped bundle.
Schedule activation awaits the workflow
reaching the repository's default branch. See `docs/AGENT-COMPATIBILITY.md`.

- [x] **AC.1 — Establish current contracts and reproduce mismatches.**
  Inspect official releases and installed schemas/source, then use isolated
  native-agent probes with local scripted endpoints. Cover startup, render
  tools, command/edit events, approvals, tasks, interruption, and recovery.
  Distinguish unsupported upstream features from regressions in existing
  behavior. No metered model calls or user agent-state changes.
- [x] **AC.2 — Fix confirmed compatibility failures serially.** Name the
  cause first; add regression coverage for each affected family; verify it
  before starting the next fix. Preserve provider-native semantics and the
  shared shell's trust boundary. Review batches of at most ten fixes cold.
- [x] **AC.3 — Make compatibility checks routine.** Keep native protocol
  checks separate from model-dependent tests, use exact tested versions, and
  add a recurring way to detect supported upstream releases moving. A stale
  fixture must not be mistaken for proof that a current engine still works.
- [x] **AC.4 — Validate the final branch and review.** Run appropriate local
  checks and native CI, review the full delta independently, and record exact
  versions, observed behaviors, and any environment-dependent limits.
  Completed December 19: the final executable change (`75b1d97`) passes all
  seven native CI cases and all 1,512 application unit cases with typecheck.
  Independent review of the writer-retirement correction has no remaining
  confirmed findings. Integration/browser CI remains a separate merge gate;
  [PR #134](https://github.com/mirafold/mirafold/pull/134) carries its current status.

Local final validation: typecheck and build pass; 358 focused adapter,
transcript and persistence cases pass, plus the process-tree regression.
All seven native gate cases pass against fresh installations made with the
CI recipe; all eight browser transcript scenarios pass. The final Codex
adapter/transport run passes 141 cases, including five new writer-retirement
regressions. Native CI run 50584505121 and the typecheck/unit job in run
50584505024 passed on `75b1d97`.

PR #134 targets `next`. GitHub's first native run passed six cases but Codex
reported a sandbox denial. A diagnostic-only follow-up ran
`codex sandbox -- /bin/true` before constructing the adapter and reproduced
`bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted` on the Ubuntu
24.04 runner (run 50583160601). This proves native sandbox initialization
fails independently of Mirafold. The gate now selects Ubuntu 22.04; it keeps
the preflight and workspace-write sandbox, with no host security mutations.
Ubuntu 22.04 passed the native sandbox and command/write steps, then exposed
a separate immediate-resume failure: `already has an active writer` (run
50583489311). `close()` and forced interruption signalled app-server but did
not wait for its exit before another client resumed the same thread. Five
unchanged local reruns passed, confirming this was timing-dependent. Four
deterministic close/recovery/cancellation regressions failed before the fix
and pass after it. Codex now tracks retiring writers by agent home and thread,
and waits for their actual exit before resuming; Stop still cancels the wait.
Cold review caught a relative-home sibling: resolve `CODEX_HOME` against the
app-server's working directory, not the session's project directory. Its
cross-workspace regression failed before that correction and passes after it.
The native Codex flow and its adapter/transport unit tests pass locally.
The corrected native gate passed on Ubuntu 22.04. Full integration/browser
CI must pass before merge; no merge or production release belongs to this
verification record.

Coverage ledger: close-read `docs/ADAPTERS.md`, Codex's changed item/notice
mapping and schema/approval seams, Claude construction/result/interrupt paths,
OpenCode transport readiness and both native probes, Gemini startup/config
and headless event seams, the implicated transcript/checkpoint code, all new
native fixtures and workflow, and `.github/workflows/ci.yml`. Other adapter
event paths and existing tests were skimmed or exercised, not presented as
a fresh line-by-line whole-adapter audit. Unrelated application code is
outside this compatibility pass. Dotenv files and `decks/` remain excluded
from all inspection and validation copies.

## Security maintenance — December 2026 (Kyle-directed)

Branch `fix/security-maintenance-2026-12-19`, based on refreshed `origin/next`
at `2862b6b`. Scope: dependency advisories and required tooling maintenance;
no new product features or release/deployment. Subsequent maintenance branches
will also target `next`; release happens after the batch is ready.

- [x] **Runtime dependency updates.** The baseline full
  Yarn audit reported 95 advisory paths across 19 package names (including
  development dependencies), not 95 demonstrated product exploits. Updated
  MCP, Express, fast-uri, ws, Zod, the Hono adapter and affected runtime
  transitives; the production Yarn audit is zero. Typecheck, build, focused
  schema tests and 27 integration cases pass. Lockfile regression checks
  cover every matching stanza, not only direct dependency selectors.
  Cold review also identified the consumer-upgrade issue addressed below.
- [x] **npm consumer upgrades.** A consumer lock could retain vulnerable
  transitive copies because dependency-level overrides do not apply. The
  server now bundles locked JavaScript dependencies and carries the Claude
  SDK's files unchanged under `dist-server/vendor/claude-agent-sdk/`. Native
  PTY/watcher packages remain normal runtime dependencies; all eight Claude
  platform packages are optional dependencies pinned to SDK 0.3.353. Existing
  adapter event handling was adjusted to the SDK's current event types, and
  conversation reset events update the persisted provider identity and clear
  stale per-conversation tool state. No new direct library was added.
  The actual npm 12 upgrade test first installs MCP 1.29.0, Hono 4.13.7,
  its adapter 1.19.20 and qs 6.16.0 from the old lock; upgrading removes that
  external tree. Both upgraded and fresh consumers load the SDK and native
  modules. The regression driver and old lock fixture now run in CI.
- [ ] **Desktop test-harness follow-up before release.** Linux Electron
  Builder preserves the final bundle and SDK files. The packaged daemon,
  native modules, render-MCP handshake, authentication, and process-tree
  shutdown passed the existing Desktop probes with test clients resolved from
  the test checkout. Desktop's current smoke script and one test import `ws`
  and MCP from Mirafold's former hoisted transitive dependencies. A subsequent
  Desktop maintenance branch must declare those test dependencies and resolve
  them from its test installation. The product artifact required no Desktop
  runtime changes. Native Windows packaging remains a Windows-runner check.
- [x] **Browser and development dependencies.** Updated affected Vite,
  Electron, shell-quote, source-map-js, Undici, semver, DOMPurify and KaTeX.
  The full Yarn audit now reports zero advisories across 481 dependencies
  after the SDK update.
  Mermaid now builds from locked modules using the existing esbuild dependency:
  its old 11.16.1 prebuilt runtime embedded DOMPurify 3.4.0, and 11.17.2's
  prebuilt still embeds 3.4.12. No new direct package was added. Mermaid's
  updated tree adds the MIT-licensed fastdom/strictdom helpers; its generated
  lazy browser chunk is 3.49 MB (974 kB gzip). The opaque iframe, no-network
  policy, source messaging and error fallback retain their existing behavior.
  The provenance test verifies the installed sanitizer/math modules and a
  single script with no external imports; real Chrome flowchart, sequence,
  math and malformed-source checks pass. The Electron 43.10.1 render-MCP
  handshake and six tool-contract integration tests pass.
- [x] **Tooling and local verification.** Remaining Node 20 GitHub Actions
  now use verified, SHA-pinned Node 24 versions. License notices are current;
  permitted local checks and fresh cold reviews are complete. This branch's
  integration path is a PR targeting `next`; full CI must pass before merge.
  Kyle explicitly authorized completing this work without further routine
  permission requests; no release or production deployment is authorized now.

Validation of the installation follow-up: typecheck, the server build,
1,490 permitted unit tests, all 44 Claude adapter cases, the real npm 10 and 12
fresh/upgrade gate, the packaged checkpoint/recovery case and all six
Electron render-MCP cases pass. The server inventory contains 78 JavaScript
packages; generated notices cover 319 package versions including installed
optional peers. The SDK's source and license files retain their original
bytes. The full source Yarn audit reports zero advisories across 481 packages.
The measured 54-file archive is 3,807,807 bytes compressed; native engines are
selected at install time and are not embedded in the portable archive.
Cold review found and verified corrections for stale checklist/task identities
after a conversation reset and Windows npm test launching. The upgrade gate
checks every remaining lock entry, including nested copies. All 199 server
integration cases pass. GitHub CI for the new commit must pass before merge;
its result is recorded on PR #133.

The full browser run passed 165/170 cases. Its five failures were diagnosed
and corrected, then all five passed focused reruns: three direct-esbuild
component fixtures needed a resolver for the real Mermaid runtime, and two
focus tests depended on Chrome permitting a cross-origin focus attempt.
Identical probes on untouched `2862b6b` with its original dependencies and
the candidate showed Chrome 159 blocking the attempt before Mirafold's guard;
the prompt kept focus and directly exercising the guard worked. The tests now
exercise that transition explicitly, establish actual frame-to-frame focus,
and prove automatic prompt focus restoration without a compensating click.
Product focus handling is unchanged. All 11 visual/compatibility cases pass,
including Chromium, Firefox and WebKit; no screenshot baselines changed.
Fresh review covered the test corrections too, with no remaining findings.

Local daemon/build/browser verification uses
`/tmp/mirafold-maintenance-validation/mirafold`, copied with `.env`, `*.env`,
`.env.*`, and `*.env.*` excluded. Its dependencies are a physical copy for
valid npm packaging (a node_modules symlink produces invalid archive paths).
The existing dotenv-reading/staging unit cases remain excluded. The user's
untracked `decks/` directory is untouched. This is a dependency-maintenance
pass, not a fresh whole-project source-code security audit.

---

A faithful browser re-skin of terminal coding agents — Claude Code, Codex,
and Gemini CLI, one adapter each (Phase P, shipped). The agent's full backend
(filesystem, bash, tools, the warm session loop) runs behind a web front end
where the agent's output stream is treated as a **UI-instruction stream**: the
agent paints into an output zone whose components change shape per response,
while a fixed, trusted shell holds the prompt box and the connection.

Business strategy — positioning, wedges, pricing, go-to-market, and the
milestone gates that sequence this plan — lives in **BUSINESS.md**. The two
build-relevant conclusions from it: ship the Phase 1 demo (1.1–1.3 + 1.6)
before Phase T, and design every seam so the daemon stays local-first.

## Locked decisions

- **Scope:** personal-first, architected so multi-user is additive later.
- **Rendering:** curated component registry first (Level 2), sandboxed
  arbitrary artifacts later (Level 3).
- **Model:** `claude-sonnet-4-6` default, `claude-opus-4-8` switchable per-task.
- **Auth:** personal API keys stay server-side. ChatGPT login is an ordinary
  supported local option with no subscription warning (Kyle, 2026-09-09,
  Phase PSC; official Codex app-server documentation). Anthropic subscriptions
  remain blocked. Gemini CLI sign-in may be tried locally, with account and
  plan availability disclosed and an explicit API-key alternative (Phase GSI).
  Google retired personal Gemini CLI access on 2026-06-18. Google's OAuth-reuse restriction is not a blanket ban on interfaces
  driving its official CLI. NO subscription of any kind is driven over the
  paid relay — the existing bound remains. API keys and local/BYO endpoints
  remain supported. `server/provider-policy.ts` is the canonical policy;
  `docs/provider-subscriptions.md` records the current research and sources.
- **Stack:** TypeScript end to end. Server: Node + Agent SDK + Express + `ws`.
  Front end: React + Vite. Package manager: **yarn**.
- **Distribution: local-first, installed like a terminal agent.** Ships as a
  global install — `npm i -g mirafold`, then `mirafold` run from **any**
  directory, on PATH exactly like `claude`/`codex`/`gemini` (`npx mirafold`
  is the zero-install try path). The daemon runs on the user's machine; we host
  only a static site/billing and (paid tier) a dumb WebSocket relay that
  forwards wire-protocol frames. The engine never runs on hosted compute; the
  API key never leaves the user's machine. Hosted execution is explicitly out
  of scope. (Rationale: BUSINESS.md §5; packaging is PLAN Step 4.10.)
- **Sessions are decoupled from connections.** A connection is a *viewport*
  that attaches to a session in a server-side registry; sessions survive
  refreshes/disconnects and fan out to many viewports (second tab, phone via
  relay). Phase 0 ships the simpler one-session-per-connection stopgap; the
  registry lands in Step 4.2 and is the substrate for persistence (4.1), the
  fleet view (4.6), and the relay (4.7).
- **A faithful browser skin of terminal agents — the product identity, and a
  core requirement.** Mirafold is **not** a generic UI with a swappable
  model. It is a **faithful browser re-skin of whatever terminal coding agent
  you already use** — Claude Code, Codex (OpenAI), and Gemini CLI, all three
  shipped (Phase P) — with Mirafold's generative UI layered on top. A
  Codex user gets **Codex** in the browser (its tools, its behavior, its
  config), never "Claude things";
  a Claude Code user gets Claude Code. "Provider-neutral" here means **faithful
  to each agent**, NOT one homogenized experience, and **no agent is
  privileged**. Mechanically: behind the `AgentSession` seam we run **each
  agent's own engine** and normalize its event stream into `WireMsg`;
  Mirafold's `render_*` / `emit_artifact` tools inject into each agent via
  **MCP** (Claude Code, Codex, and Gemini CLI all support MCP). No translation
  proxy in the request path. We do **not** build a generic agent loop or our
  own tools — that would be faithful to no one. The substrate is already right:
  the wire protocol, output zone, security model, and generative UI consume
  `WireMsg` only, so a new agent is one adapter, not a rewrite. Built as
  **Phase P (shipped 2026-07-06; steps archived in PLAN-ARCHIVE.md)**; the
  normative adapter contract is **docs/ADAPTERS.md**. (Local models
  come through whichever agent can point at a local endpoint — Phase L is the
  ergonomics; Step 1.4's render fallback lets weaker/local models degrade to
  styled text.)
- **Relay service architecture (locked 2026-07-07):** the R.2 relay is a
  **portable Node.js + `ws` process** — the stub's shape grown up — in a
  separate **private repo** (`genui-relay`, the open-core split). No
  proprietary programming model (Cloudflare Workers/Durable Objects
  explicitly rejected: rewrite-to-leave lock-in on the launch-critical
  path). Initial deploy: **Fly.io, single instance/region** — automatic
  TLS, container deploys, and a later multi-region path whose only
  platform-specific code is a ~20-line `fly-replay` routing shim (pair
  affinity), added ONLY if growth demands it. The same artifact runs on
  any VPS/app host, so the vendor is replaceable behind the domain we
  own. Rationale: pair affinity is the hard part of "global relay";
  every zero-ops global offering sells proprietary routing for it, and
  the stateless dumb-forwarder design already caps any future migration
  at reworking one small service while every installed daemon just
  re-dials. (Kyle's constraints, all met: no lock-in, easy scaling, no
  rewrite-on-success beyond that bounded service.) *(2026-07-15: the
  open-core half of this decision is REVERSED — Kyle's call, the relay goes
  open (MIT) too; we sell the hosted convenience, and open relay code is a
  trust asset for the E2E story. The separate repo, Fly deploy, and paid
  entitlement gate all stand unchanged. Executed by Phase K.1; until that
  flip lands the repo remains private.)*
- **Dev without the API:** when `ANTHROPIC_API_KEY` is unset the server falls
  back to a `MockSession` — same `AgentSession` interface, same wire protocol,
  scripted replies (5 shuffled demo templates). Every UI capability is built
  and tested against the mock first; live-agent verification comes last.
- **UI verification:** every front-end step is verified in headless Chrome via
  `playwright-core` (drives real typing/clicks against the system browser).

## Design identity · security model · wire protocol (locked)

These three load-bearing references were seeded here in Phase 0 and later
maintained in the README. The duplicate plan copies were retired 2026-07-15 to
end the drift risk; the current forms now live in the architecture
documentation:

- **Design identity** → `docs/ARCHITECTURE.md`, “Standing constraints” —
  terminal successor, not a chat app:
  mono-in / rich-out, no bubbles ever, and **provider-native transcript
  fidelity + collapse-on-finalize**: show the same user-visible activity the
  selected terminal agent shows, neither raw adapter internals nor less useful
  state; noisy live activity folds to one expandable record when it settles.
- **The core security model** → `docs/ARCHITECTURE.md`, “Trust boundaries” —
  trusted shell vs. sandboxed output zone; the boundary is inviolable, and the
  API key never reaches the browser.
- **The wire protocol** → `docs/ARCHITECTURE.md`, “Wire protocol” —
  `server/protocol.ts` is the one
  shared contract, and **later phases ADD message types (or optional
  fields), never reshape existing ones** — every step below relies on that
  rule.

## How to use this plan

Each step below is sized to be completed reliably in a single prompt. Work them
in order. Each has **Goal / Build / Files / Done when**. Do not start a step
until the previous step's "Done when" is satisfied. Check items off as you go.

**`/next` is permission WITHIN a phase only — never permission to start a new
phase (Kyle, 2026-08-25, absolute).** `/next` (or `$next`) means: do the next
unfinished step of the phase that is already in progress. When the current
phase's last step is done, or no phase is in progress, `/next` STOPS and
reports — it does not open the next phase, and it does not pick a branch that
happens to exist. Starting a phase requires Kyle's EXPRESS request naming
that phase, in his own words, in the conversation; a phase in this file, a
memory note saying "next = X", or an existing `feature/*` branch is never
that request. This rule exists because Phase PN was started twice without it
being asked for (the `feature/file-panes` branch, and again on 2026-08-25).

---

## Completed phases (archived)

**The rule this file follows:** only OPEN steps carry a full body here.
A step that finishes is compressed to a one-line `[x]` pointer, and its
Goal/Build/Files/dated-status history moves **verbatim** to
**PLAN-ARCHIVE.md** — nothing is deleted, only relocated. A completed *phase*
keeps a short summary block plus any **standing rules that outlive it** (those
stay here, because they still bind future work). Everything below marked `[ ]`
is the remaining work.

**Done and archived:** Phases **0, T, 1, 2, 3, T2, P** (the spine through the
faithful per-agent skins) · **4** except 4.7 (→ Phase R) · **G, H, H2**
(relay dedup + human legibility) · **S** (theme system) · **N** (onboarding
backend picker) · **V** (visual + fidelity gaps) · **A** (accessibility) ·
**C** (CI/CD) · **E** (Explorer) · **M** (Mission control) · **E2** (Explorer at scale) ·
**E3** (Explorer visual polish) · **W** (live tree), **UX** (native prompt discovery, transcript fidelity,
durable provider recovery, and branch test-audit closure) · **CR** (Changes
review workspace) · **NF** (needs-you notifications) · **FD** (file
drag-and-drop) · the paintings polish batch · **OC** (OpenCode adapter) ·
the superseded Gemini deprecation record · **RC** (remote OpenCode create) · **SA** (subagent
view) · **RF** (pre-release findings closure) · **LD** (live document view), plus the finished steps of the
still-open Phases **K, R, F, Q, L**.

Archive passes, each a section header in PLAN-ARCHIVE.md you can navigate to:
2026-07-08 · 2026-07-10 · 2026-07-15 · "Moved 2026-07-17" · "Moved 2026-07-19"
· "Moved 2026-07-24" (Phases A/C/E/M + V.4–V.6, and the completed material
lifted out of the still-open Phase R steps) · "Moved 2026-07-27" (Phases
E2/W step bodies, the Phase E/M narrative passes, the R.4l item-5
investigation, the CI-flake breakdown, and finished stretch-goal specs) ·
"Moved 2026-08-09" (Phase UX) · "Moved 2026-08-12 (prune — completed
bodies)" (a sweep of finished bodies across Phases 4/R/A/Q, the 2026-07-27
audit section, and the stretch goals) · "Moved 2026-08-14 (post-SA prune —
completed bodies)" (the NF/FD step bodies, paintings polish, Phase OC, the
superseded Gemini deprecation record, Phase RC, and the whole Phase SA record) ·
"Moved 2026-08-14 (Phase RF — completed body)" (Gemini support restoration,
OpenCode interrupt recovery, and corrective validation) · "Moved 2026-08-19
(Phase LD — completed Step LD.1–LD.4 bodies)" (live document composition,
visual treatment, responsive closure, and final regression proof).

---

## Phase UX — Native prompt discovery, transcript fidelity, and session recovery

- [x] **Phase UX implementation, approved follow-up, correctness closure, and security closure complete (2026-08-10).**
  Provider-native pre-submit catalogs, terminal-sized settled activity, durable
  provider-conversation recovery, and scroll-preserving transcript-click prompt
  focus are implemented across Claude Code, Codex, and Gemini CLI. The eight
  follow-up correctness findings and every security-audit item—including the
  hardening-only and theoretical findings—are closed with direct regressions. Full
  specification, implementation/refactor/correctness/security record, and proof live in
  **PLAN-ARCHIVE.md** under “Moved 2026-08-09.” The complete phase and its
  UX.6–UX.9 follow-ups landed in `next` through PR #31 (`9e833849`) after DCO,
  Cloudflare Pages, Tier 1, and combined Tier 2/Tier 3 all passed.
- [x] **Steps UX.6–UX.10** — all done 2026-08-10/12 (prompt-return settle +
  behavior-preserving refactor; the eight correctness findings; the security-
  audit findings; the branch test audit — whose real-turn instability was
  closed in Step L.4; collapse-on-finalize surviving narrating engines).
  Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

---

## Phase 4 — Product hardening (the "others would want it" path)

Goal of the phase: persistence, multiple sessions, polish, robust resume, and
the multi-user seam. Each step is optional/independent — do as needed. Phase P
shipped first, as required (provider-neutrality was a prerequisite, not a
parallel track); everything below except the 4.7 relay is now done — and 4.7
is expanded into **Phase R** below (the 2026-07-07 launch-complete pivot:
the relay ships *before* launch, purchasable on day one, not after an M2
signal).

Steps 4.1–4.6 and 4.8–4.10 are **done** — moved to **PLAN-ARCHIVE.md**
2026-07-08 with their full dated status notes (same convention as the
earlier phases). Only 4.7 remains below (the pointer to Phase R), plus dated
records of later unplanned polish batches.

- [ ] **Step 4.7 — Hosted relay seam (the paid tier)** → **expanded into
  Phase R below** (launch-complete pivot, 2026-07-07). The original scope —
  daemon dials out via WSS with a pairing token; the relay is a dumb
  forwarder shuttling `WireMsg`/`ClientMsg` frames; to the registry a
  remote device is just another attached viewport; per-pair E2E encryption
  before charging — is unchanged; it's now sized into R.1–R.7 and sequenced
  *before* launch instead of behind the M2 signal. Check this box when
  Phase R ships.

- [x] **Step 4.11 — Cockpit polish batch (unplanned, Kyle-driven)** — done 2026-07-16, all e2e-covered; status bar regrouped (home ⌂ + end far left), collapsible prompt-bar cwd, fleet cwd column → hover tooltip, dismissible new-session card. Theme pill untouched (LOCKED). → PLAN-ARCHIVE.md.

- [ ] **Step 4.12 — Interstitial on `exp://` links (deferred hardening, 2026-07-28 audit)** —
  transcript markdown renders Expo Go deep links as tappable (the
  mobile-app preview workflow; scheme allowance + dead-link fix landed
  2026-07-28, pinned in `web/src/registry/Md.test.ts`). Link text can lie
  about its target, and Expo Go runs the bundle at whatever address the
  link names — disclosed in SECURITY.md's known-trust-decisions. This step
  adds the active layer: tapping an `exp://`/`exps://` link first shows a
  small shell-owned card (the ModalCard idiom) revealing the link's TRUE
  target, and the user confirms the hand-off. Defeats masked link text at
  the cost of one tap per preview. **Trigger:** do this when phone/relay
  mobile-app sessions become a real usage path (Kyle's call, 2026-07-28 —
  deliberately not built while phone usage is just us). Sized ~half a day
  including an e2e pin (tap → card shows raw target → confirm opens,
  dismiss doesn't).

- [x] **Step 4.13 — Phone-testing bug batch (unplanned, Kyle-driven)** —
  done 2026-07-28; three phone/relay bugs fixed, e2e-pinned +
  mutation-tested (busy-turn activity line, tappable permission strip,
  `exp://` links). Standing: the uncapped permission `detail` is accepted,
  no action (Kyle 2026-07-28 — don't re-litigate absent an engine emitting
  huge payloads); relay port-tunneling explored and parked (revisit only if
  phone-first app-building becomes real usage). Full record → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Step 4.14 — The activity indicator, done right (Kyle-driven rework
  of 4.13's fix #1)** — done 2026-07-29; Kyle's bar: at all times while
  Mirafold works with nothing painting, something visibly alive says so.
  `ActivityLine.tsx` chrome above the prompt box + Shell-owned label +
  replay-safe open-turn counter — now the pure reducer
  `web/src/transcript/turn-busy.ts`, whose Tier-1 pin is the dependable guard (the
  e2e's queued-turn boundary assertion remains a smoke test; its
  honest-limits caveat is preserved verbatim in the archive). Full record →
  PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Step 4.15 — Beta-channel trust follow-ups (beta tester 002's
  evaluation)** — done 2026-07-29; SECURITY.md ships in the package, the
  tarball fingerprint is published where testers look, and WELCOME.md
  carries a "cautious first run" recipe. Full record → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Step 4.16 — Whole-repo bughunt batch (2026-07-29, Kyle: "do em
  all")** — 27 verified findings across six subsystems (adapters, sessions,
  server core+pty, relay, web core, web components), all fixed same day,
  each with a pinned regression (several mutation-proven). One deliberate
  non-fix stands: no client-side prompt-size cap (a feature call — a >cap
  paste costs one clean socket close; add only if that UX bites). Full
  finding ledger → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [ ] **Step 4.17 — Relay hello freshness (deferred hardening, 2026-08-11
  audit)** — the daemon's relay hello (`relay-crypto.ts` / `relay-client.ts`)
  carries no relay-supplied freshness (nonce/timestamp challenge), so a hostile
  or compromised relay can REPLAY a recorded hello and open up to
  MAX_REMOTE_VIEWPORTS (16) zombie viewport channels, each held ~90 s. Bounded
  and resource-only: the replayer gains no confidentiality or integrity — the
  per-connection E2E keys derive from `nonceD`, which travels sealed, so the
  replayer can't read or drive any session; it only ties up viewport slots
  against a party (the relay) that can already withhold service by refusing to
  forward. Acknowledged inline in `relay-client.ts`. The fix is a real protocol
  change — a relay→daemon challenge the hello must echo — so it is sized as a
  step, not folded into a bugfix: add a server-issued nonce to the pre-hello
  frame, bind it into the hello's AAD, and reject a hello whose challenge the
  daemon didn't just issue. **Trigger:** before the relay carries non-trivial
  third-party traffic, or any time the relay operator is less trusted than
  today (it's ours). Sized ~half a day incl. a sibling-itest pin (recorded
  hello + fresh challenge → refused).

- [x] **Step 4.18 — Test-audit pass (2026-08-11)** — all three tiers
  repeated clean; 10 stated invariants falsified by product mutation; two
  tests genuinely repaired (chart old-client, fs-explorer small-tree),
  three assertions tightened. The redundant-but-backstopped tests it chose
  to report rather than delete still await Kyle's call — the list is
  preserved in the archive. Full record → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

---

## Phase K — Legal & compliance readiness (opened 2026-07-15; gates the remaining Phase R steps)

Origin: a 2026-07-15 full legal review (provider terms re-verified against
current published docs the same day). The finding, in one line: the
architecture already sits on the defensible side of every hard line (the
provider-policy gate, E2E blindness, local-first execution) — what's missing
is almost entirely *paper*: an entity, the two user-facing legal documents,
disclosure hygiene, and a handful of one-command checks. Two decisions Kyle
locked the same day, recorded here:

- **The relay goes open (the 2026-07-07 open-core split is REVERSED).**
  Kyle's call: we sell the hosted convenience, not code secrecy — and open
  relay code is a comfort to exactly the security-conscious audience the E2E
  story courts ("verify what the relay can't see"). The paid tier and the
  entitlement gate are unchanged; only the source visibility flips. Two
  consequences: the deferred git-history-scrub question is now **moot**
  (nothing private left to leak from the shell's history), and the site's
  "open source" line can cover the whole product. Executed by K.1.
- **Billing/tax is outsourced to a merchant of record** (Paddle /
  Lemon Squeezy class) for a fee premium — convenience over margin, Kyle's
  explicit call. K.4 picks the vendor and reworks R.5's Stripe-specific half;
  the Ed25519 entitlement-token design is vendor-agnostic and stands as built.
- **The disclosed-uncertainty rule** (locked 2026-07-15, after K.3 executed):
  when a provider's terms are uncertain — neither clearly permitting nor
  prohibiting — and our exposure is minimal with a visibly permissive provider
  posture, take the PERMISSIVE reading and put the uncertainty in front of the
  user (their account, their call), under two hard conditions: the disclosure
  states uncertainty, never permission; and enforcement degrades gracefully
  (the blocked state + one-line flip stay ready). Written prohibitions are
  always honored; the paid relay always fails closed. Canonical statement
  lives in `server/provider-policy.ts`; first application: the codex
  subscription row.

**Sequencing:** these steps gate the remaining Phase R build steps (R.5
onward) and the R.7 launch — R.7 must not execute while any K step is open
except K.10's actual filing and the parking lot. Nearly everything here is a
decision, a document, or Kyle's-hands account work, so Phase K may proceed in
parallel with Phase H without disturbing H's behavior-preserving invariant;
the only code it touches is a LICENSE file, dated comment edits in
`server/provider-policy.ts`, and (K.3, conditionally) one boolean in that
same file. Steps marked *(assistant: investigate)* need thorough
re-verification against current primary sources before acting — do not act
on this plan's summary alone.

**Sequencing amendment (2026-07-16):** a load-bearing premise was reversed
after verifying Paddle's onboarding directly — **a registered entity is NOT
required to sell.** Individuals/sole traders open *live* Paddle accounts with
identity verification only (no business verification). So **K.2 (the LLC) is
deferred to a revenue trigger** — 50 paying customers or ~$500/mo recurring
revenue, whichever first — alongside K.10, and **R.7 may now launch with both
K.2 and K.10 still open**; the interim seller is Kyle as a sole proprietor
(Kyle Serrecchia d/b/a Mirafold). What still gates R.7: K.5's pages (now live)
and K.6's site pass. Detail in the K.2 / K.4 / K.5 / K.7 notes below.

- [x] **Step K.1 — Open the relay (decision executed)** — done 2026-07-15; genui-relay relicensed MIT (LICENSE + package.json), READMEs rewritten for the open state, shell/BUSINESS docs reconciled, the public-flip moment seeded into R.5b(b); repo stays private until that flip lands. → PLAN-ARCHIVE.md.

- [ ] **Step K.2 — Legal entity before the first charge** *(Kyle's hands —
  external filings; ~a week of lead time, start early)*
  - Goal: no natural person is the counterparty to paid traffic whose
    product feature is "a phone on the internet drives a shell on a
    customer's machine." Unbounded personal liability → bounded entity
    liability, for a few hundred dollars.
  - Do: single-member LLC (state filing directly, or a bundler like Stripe
    Atlas — fine even if billing lands on a merchant of record); EIN;
    business bank account; the billing/MoR account created **under the
    entity** (migrating a personal payments account later is painful). The
    entity becomes the named party in K.5's ToS, the site footer, and both
    repos' LICENSE copyright lines.
  - Done when: the entity exists and K.4/R.5's live payment configuration is
    created under it — a **hard prerequisite**: no live checkout under a
    personal account, ever.
  - **Amendment (2026-07-16 — the "hard prerequisite" is WITHDRAWN, deferral
    decided).** Verified against Paddle's own docs that a registered entity is
    NOT required to go live — individuals/sole traders create live accounts
    with identity verification only. That was the sole hard reason to form the
    entity before launch, so it's gone. K.2 is now **deferred to a revenue
    trigger: 50 paying customers or ~$500/mo recurring revenue, whichever
    first** (Kyle's call — California's flat $800/yr LLC franchise tax isn't
    worth spending before the idea earns). **Interim posture:** sell as a sole
    proprietor; Kyle Serrecchia d/b/a Mirafold is the named party in K.5's ToS
    and the site, with K.5's ToS liability cap + consequential-damages
    exclusion applying in the interim. **When the
    trigger fires:** form the CA single-member LLC (~$70 + $800/yr franchise
    tax), EIN (free), business bank account, **convert the Paddle account from
    individual to business** (supported flow via `sellers@paddle.com` — a
    re-verification cycle, not a rebuild), swap the entity name into ToS / site
    footer / both LICENSE lines, and file the trademark (K.10) under the LLC.

- [x] **Step K.3 — Provider-terms re-verification** — done 2026-07-15; every row pinned to a dated primary source: the Anthropic ban verbatim, Gemini individual-account service ended 2026-06-18 (API keys continue; Antigravity succession check → R.6), and the codex row settled as allowed-locally under the standing **disclosed-uncertainty rule** (July assessment; superseded by Phase PSC, 2026-09-09). All four tiers green, twice. → PLAN-ARCHIVE.md.

- [x] **Step K.4 — Merchant-of-record billing** — vendor: **PADDLE**
  (investigation 2026-07-15; every hard requirement from BUSINESS §7 + R.5
  verified native against Paddle's docs: card-required 7-day trial,
  cancel-at-period-end, $12/mo · $99/yr, signed `trialing`/`active`
  lifecycle webhooks that map verbatim onto the Ed25519 minting rule,
  hosted checkout from a static page, MoR tax; fees 5% + 50¢, accepted.
  Field comparison — Lemon Squeezy / Stripe Managed Payments / Polar /
  Creem — and the FTC-rule→ROSCA citation correction: → PLAN-ARCHIVE.md).
  Account created 2026-07-16 as individual/sole trader (the finding that
  deferred K.2). **Closed 2026-08-12 as long since satisfied:** both
  Paddle reviews PASSED 2026-07-19 (KYC verified + `mirafold.com` domain
  approved + SaaS taxable category — Kyle's dashboard read), and the
  Done-when was met live 2026-07-22 when R.5's checkout → webhook →
  entitlement-minting build ran against the account end-to-end on Kyle's
  real purchase, through the closed relay gate. Payout/bank details set
  up (confirmed 2026-07-30). Full status history → PLAN-ARCHIVE.md; the
  superseded pending-review text → PLAN-ARCHIVE.md, "Moved 2026-08-12
  (prune addendum — verified-stale items)."

- [x] **Step K.5 — ToS + Privacy Policy (from a written data inventory)** —
  done: four pages LIVE on mirafold.com 2026-07-16 (`/terms` `/privacy`
  `/refunds` `/contact` — refund + contact added because Paddle's review
  needs them), written from the real data inventory (E2E-blind relay, IPs
  in memory only and never logged, no cookies/analytics anywhere; Fly.io +
  Cloudflare named as subprocessors, **Paddle an independent controller**);
  named party Kyle Serrecchia d/b/a Mirafold, governing law California;
  ToS carries the warranty disclaimer, fees-paid cap + consequential
  exclusion, the only-systems-you-own AUP line, and the trial/cancel
  mechanics. 2026-07-17: **DMARC live** (`p=reject`, rua→security@ —
  nothing legitimately sends as @mirafold.com; revisit before any
  send-as), **Fly.io DPA executed** (Dropbox Sign via fly.io/documents),
  **Cloudflare DPA verified in force** by incorporation (self-serve
  agreement §6.1, DPA v6.4) — dated copies in Kyle's legal folder, outside
  the repos. The dated inventory doubles as the GDPR Art. 30 record.
  **Open tail rides the K.2 revenue trigger:** lawyer review +
  entity-name swap. Small chore owed: swap the contact page's phone for a
  dedicated Google Voice number once its ID check clears. Full build
  spec + amendments + status history → PLAN-ARCHIVE.md.

- [x] **Step K.6 — Claim accuracy + third-party trademark hygiene** —
  **executed 2026-07-27** (both halves; goes live on each repo's next push).
  Site half (S.7): E2E copy qualified everywhere it appears (index Pro
  bullet + both FAQ answers + their JSON-LD mirrors, llms.txt, beta.html) —
  "ciphertext plus bare connection metadata, never content or keys"; the
  non-affiliation footer line on all six standard-footer pages; ™ on the
  wordmark (masthead + footer, small/quiet, CSS in styles.css); the
  open-source line upgraded to cover the relay code itself. Verified
  headless at 1280w + 390w. README half: the same non-affiliation line in
  the stranger-facing top, and both relay E2E passages qualified with the
  metadata clause. Word-marks-only re-confirmed (no provider logos exist in
  either repo).
  *(original contract below)*
  *(executes in the site repo — site PLAN S.7; this step is the contract)*
  - Goal: everything the marketing says about security and about other
    companies' products stays literally true and safely nominative.
  - Build: E2E claims qualified to match the K.5 inventory (the relay sees
    ciphertext plus connection metadata; the R.2 "who serves the app JS"
    asterisk stays honestly worded). A non-affiliation footer on the site
    and in the README's stranger-facing top (the npm page renders it):
    "Claude Code, Codex, and Gemini CLI are trademarks of their respective
    owners; Mirafold is not affiliated with or endorsed by Anthropic,
    OpenAI, or Google." Word marks only — never provider logos, never their
    branded visual identity in our marketing (naming a product to state
    compatibility is nominative fair use; logos and implied endorsement are
    where it dies). ™ on Mirafold until K.10 registers. The K.1 decision
    upgrades the site's "Free and open source — MIT" line to cover the whole
    product — a copy opportunity, not just compliance.
  - Done when: the site pass ships (verified per the site's own
    conventions) and the README carries the same non-affiliation line.

- [x] **Step K.7 — SECURITY.md + vulnerability-disclosure contact (both repos)** — done 2026-07-16; SECURITY.md in both repos (7-day acknowledgment, no bounty, latest-release support, each pointing at its repo's real attack surface), and `security@` + `support@mirafold.com` live via Cloudflare Email Routing → verified inbox, end-to-end tested (leftover Namecheap MX removed; deliverability verified). → PLAN-ARCHIVE.md.

- [x] **Step K.8 — Dependency license scan** — done 2026-07-15; no copyleft in either production tree (shell: MIT/ISC/Apache/BSD + the proprietary Anthropic Agent SDK, stated plainly in the README's License section; relay: just `ws`, MIT — stale lockfile metadata resynced). Copyright-line swap to the entity stays owed to K.2. → PLAN-ARCHIVE.md.
  *2026-07-27 amendment (external legal review):* the scan's
  `--production` method structurally misses the browser bundle — the
  web-side libraries are devDependencies but `vite build` compiles them
  into the shipped `dist/` (react, react-markdown, mermaid + its embedded
  dompurify, …). Closed the same day: `THIRD-PARTY-NOTICES.md` (212
  packages, full license texts, ships in the npm package via `files`),
  generated by `scripts/third-party-notices.mjs` — regenerate on any
  web-side dependency change. dompurify is dual `MPL-2.0 OR Apache-2.0`;
  the notices file elects Apache-2.0, so the no-copyleft claim holds for
  the bundle too. The README's License section was updated.

- [x] **Step K.9 — Contributor policy** — done 2026-07-15; **DCO adopted** over CLA, recorded in R.5b(e); CONTRIBUTING.md in both repos; the GitHub DCO check turns on at the public flip (R.5b/R.7 mechanics). → PLAN-ARCHIVE.md.

- [ ] **Step K.10 — Mirafold trademark filing** *(Kyle's hands; NOT
  launch-gating; assistant: investigate first)*
  - Goal: a priority date on the coined mark before launch attention — the
    GENUI® lesson, applied forward. The 2026-07-11 knockout search was
    clean; an intent-to-use application locks priority **before** launch.
  - Investigate first (assistant): confirm classes (expect 9 + 42), filing
    basis (intent-to-use pre-launch vs. use-in-commerce at launch), specimen
    expectations, and current TEAS fees (~$250–350/class as of the review) —
    deliver Kyle a filing brief he can follow without a lawyer.
  - Do (Kyle): file via TEAS under the K.2 entity. ™ in use until
    registration; ® only after.
  - Done when: the brief is delivered (assistant half) and the application
    is filed (Kyle's half — before or shortly after launch both work).
  - Status (2026-07-15): 🟡 **assistant half DONE — filing brief delivered**
    (written into Step 6 of the Phase-K brief document,
    `~/mirafold-phase-k-your-steps.html`); box open on Kyle's filing.
    Findings, verified against the USPTO's current (post-Jan-2025) fee
    structure: **base application $350/class** (the old TEAS Plus/Standard
    split is gone — one base fee for all §1 and §44 filings); classes
    confirmed **9** (downloadable software — the npm-distributed client)
    **+ 42** (software as a service — the hosted relay) = **$700 up front**;
    **avoid the $200/class free-form-description surcharge** by picking
    pre-approved entries from the Trademark ID Manual inside the filing UI;
    basis **§1(b) intent-to-use** recommended (locks priority pre-launch;
    no specimens at filing), which owes a **$150/class Statement of Use**
    (~$300) with specimens once sales are real ($125/class per 6-month
    extension if needed; windows run from the Notice of Allowance, up to
    36 months). Realistic all-in for both classes: ≈$1,000. Alternative
    recorded: file §1(a) use-based at launch instead — saves the SOU fees
    but gives up the pre-launch priority date, which defeats this step's
    purpose (the GENUI® lesson). Applicant must be the K.2 entity.

- [x] **Step K.11 — Export-control sanity note** — done 2026-07-15; platform WebCrypto only = *standard* cryptography, so the public flip itself completes EAR compliance (15 CFR §742.15(b), post-2021 rule — no BIS notice owed). → PLAN-ARCHIVE.md.
  *2026-07-27 note (external review):* BIS's live guidance page still
  describes the §742.15(b) one-time email (to crypt@bis.doc.gov +
  enc@nsa.gov, with the repo URL) as what takes publicly available
  encryption source out of the EAR; a reading of the 2021 rule says the
  email is only owed for non-standard crypto. The email costs $0 and five
  minutes — **send it at the public flip regardless** (belt and
  suspenders); added to the R.5b/R.7 flip mechanics by this note.

- [x] **Step K.12 — Compliance closure notes** — done 2026-07-15; dated closures, each with its basis: EU AI Act (neither provider nor deployer; faithful-skin rule avoids Art. 25 requalification), EAA (microenterprise exemption; checkout UI is Paddle's), ePrivacy (no cookies/telemetry anywhere on the site — verified in code and live; the daemon's own local auth cookie is strictly-necessary and consent-exempt), plus ECPA/OFAC/money-transmission one-liners. → PLAN-ARCHIVE.md.

**Phase K parking lot (post-launch, revenue-triggered — explicitly NOT R.7
gates):** cyber/E&O insurance once real revenue exists; CCPA formalities at
its thresholds (far off at launch scale); **the EU/UK formalities bundle**
(parked 2026-07-15, Kyle's call — a deliberate, written deferral): the GDPR
Art. 27 EU representative, the separate UK representative + ICO
data-protection fee (Tier 1, £40/yr), and the DSA Art. 13 legal
representative for the relay (a mere-conduit-shaped service; no
small-company exemption on paper) are owed only while actually serving
EU/UK residents, and enforcement at launch scale is a paper risk, not a
practical one. **Trigger to act: a meaningful EU/UK customer base — ≈ the
first $1k of EU-sourced revenue or ~10 EU customers. Then: appoint a
bundled EU+UK+DSA representative service under the K.2 entity (a few
hundred dollars/yr) and pay the ICO fee — an afternoon, funded by the
revenue that triggered it.** Until then: sell everywhere via Paddle (VAT
collection is theirs regardless), and this written deferral is the record
that the posture is deliberate.

---

## Phase R — The relay + one full launch (pivot, locked 2026-07-07)

Goal of the phase: launch **once, complete** — the demo post, repo public,
`npm publish`, and a purchasable Pro tier (the relay: your sessions from any
device) all on the same day. Strategy rationale and accepted trade-offs:
BUSINESS.md §9 (pivot note) + §8 risk 2. Target ≈ two weeks (~2026-07-21);
R.1–R.3 are the security-sensitive core — do them first, inside the Fable-5
window (~2026-07-12). Non-negotiables apply throughout, two above all:
secrets/keys never transit the relay, and the relay never becomes a proxy in
the agent's request path — it forwards opaque frames between viewports and
the registry, nothing more. L.2/L.3 stay demand-gated post-launch;
notifications are **not** part of the launch and are not sold until built.

- [x] **Step R.1 — Relay envelope + daemon dial-out** — done 2026-07-07; the relay envelope + outbound WSS dial-out, remote viewports multiplexed as ordinary Connections, verified across all tiers against the in-repo stub. Full status → PLAN-ARCHIVE.md.

- [x] **Step R.2 — The relay service, deployed** — completed 2026-08-09.
  DEPLOYED and verified in production: the standalone `mirafold-relay` repo
  (single source of truth since G.1), a `ws`-only pure forwarder, live at
  **`wss://relay.mirafold.sh`** — a real daemon streamed a full turn while
  the logs showed only connection metadata (the Done-when, observed). The
  cellular-phone pass closed 2026-07-30 (marginal rural LTE + the wifi→LTE
  mid-turn flip, twice); the default `MIRAFOLD_RELAY_URL` bake landed
  2026-07-30 (entitled daemons only — an unentitled daemon never dials;
  `off` opts out) with the same-day false-"paired" backoff fix; the rename
  completed 2026-08-09 — the deployed Fly app names (`genui-relay*`) and
  the `genui-relay v1` key-derivation salt stay frozen as protocol
  contracts. Full build/deploy/closure history → PLAN-ARCHIVE.md ("Step
  R.2 — status history" + "Moved 2026-08-12 (prune — completed bodies)").

- [x] **Step R.3 — Per-pair E2E encryption** — done 2026-07-07; WebCrypto AES-GCM, per-connection directional keys off the pairing code, fail-closed on tamper/replay/reorder; the relay sees only ciphertext. → PLAN-ARCHIVE.md.

- [ ] **Step R.4 — Remote viewport UX (the phone experience)**
  - Goal: connecting from a phone is one scan, and driving a session there
    is genuinely pleasant — this is the thing people pay for.
  - Status: built + verified locally 2026-07-07 — the shell-owned `⧉ pair`
    QR affordance (pairing info rides the hello to LOCAL viewports only;
    the code never crosses the relay, even encrypted), a phone-width CSS
    pass (≥40px tap targets, wrapping bars, no sideways scroll), and
    resilience via the existing 4.4 seq-resume + heartbeat. Tier-3
    `phone.e2e.ts` proves QR → pair → drive → permission-by-thumb → a
    mid-turn offline→online flip that RESUMES the stream (pre-blip DOM
    node still connected); Tier-2 pins that a sudo-style password from
    the remote viewport reaches the PTY only (the 4.9 invariant, now
    load-bearing). **2026-07-13: worked end-to-end on a real phone over
    wifi** through the deployed relay + app.mirafold.com. Full build
    detail → PLAN-ARCHIVE.md.
  - ✅ **CLOSED 2026-07-30 — the cellular pass is done** (R.2/R.6's LTE
    check). Kyle paired and ran a session on **cellular with wifi off** on
    the fixed 0.3.0 build, from the single spot in a rural house that gets
    data — a marginal link, not a strong one. Then the **wifi→LTE mid-turn
    flip, twice**: wifi dropped while a turn was streaming, and the session
    recovered on its own both times with the transcript intact. The
    machinery behind that is `web/src/transport/ws.ts` — 25s ping / 8s pong deadline
    to catch the half-open socket, 500ms→5s reconnect backoff
    short-circuited by the browser's `online` event and tab-visible. The
    styling/UX punch list that first phone session surfaced is R.4l
    item 1, not this step.
  - Done when: a real phone pairs by QR, drives a full session (prompt,
    render components, permission answer, interrupt) comfortably, and
    survives a network flip (wifi→LTE) mid-turn without losing the
    transcript.

**The gap-close block (R.4b–R.4h), re-sequenced 2026-07-08.** Seven
pre-launch steps from the evaluation series. Step ids are
discovery-stamped and STABLE — commits, memories, and cross-references
cite them — so the letters don't move; the ORDER below is the order to
work them (priority, not discovery date). Cut line if the launch window
forces one: **R.4f, R.4b, R.4h — don't launch without** (a crash bug, the
likeliest-user honesty fix, and the compat fix that's only cheap before
relay skew exists); **R.4d, R.4g — strongly should** (a DoS lever and the
bug-report surface); **R.4c, R.4e — slip only as a last resort** (honesty
polish and security-test insurance).
**Added 2026-07-10 (provider-ToS review — different provenance, same
pre-launch block): R.4i, R.4j. R.4i is don't-launch-without (legal
exposure to Kyle and to users, not polish); R.4j is the prose that pairs
with it. Both sequence BEFORE R.5.**

- [x] **Step R.4f — `!` must not kill the daemon** — done 2026-07-08; per-platform shell selection + wrapped spawn, so a bad shell errors only that session, never the daemon. → PLAN-ARCHIVE.md.

- [x] **Step R.4b — First-run honesty** — done 2026-07-08; live-credential detection, an honest shell-drawn demo banner with no fake cost, onboarding hints, and port-walk + 403 wording fixes. (Its subscription-login-counts-as-live half was later reversed by R.4i.) → PLAN-ARCHIVE.md.

- [x] **Step R.4d — Cap `!` passthrough output** — done 2026-07-08; `BANG_OUTPUT_CAP_BYTES` bounds bang output on the wire and in the replay ring so one runaway command can't flood viewports or evict the transcript. → PLAN-ARCHIVE.md.

- [x] **Step R.4h — Protocol compat hardening** — done 2026-07-08; the Postel split (strict schemas at the source, tolerant `clientSchemas` at the client), tested ignore-unknown on both ends, raw-string fallback for unknown agent names. → PLAN-ARCHIVE.md.

- [x] **Step R.4g — Supportability sweep** — done 2026-07-08; version everywhere (`--version`, boot line, hello, status bar, client skew log), timestamped error mirroring, `MIRAFOLD_DEBUG=1`, secret-scrub warnings, last-gasp crash handlers. → PLAN-ARCHIVE.md.

- [x] **Step R.4c — Resilience honesty** — done 2026-07-08; an explicit "that session ended — started a new one" notice replaces the silent URL swap, and busy/stop clears on a mid-turn daemon drop. → PLAN-ARCHIVE.md.

- [x] **Step R.4e — Prove the artifact sandbox fails closed** — done 2026-07-08; Tier-1 unit tests on `parseBridgeAction`/`wrap()` + a Tier-3 hostile-artifact suite, with a flip-each-defense proof (each containment property has a test that fails when the defense is removed). → PLAN-ARCHIVE.md.

- [x] **Step R.4i — Per-provider credential policy** — done 2026-07-10; `server/provider-policy.ts` is the one source of truth: the then-current Claude/Gemini subscription blocks, no subscription over the relay, tri-state onboarding (`live`/`blocked`/`none`), the relay gate in `connection.ts`. The Gemini block was superseded by Phase GSI on 2026-09-09; Anthropic and the relay boundary remain. Verified all three tiers. → PLAN-ARCHIVE.md.

- [x] **Step R.4j — Reconcile docs & business to the provider policy** — done 2026-07-10 (prose-only); PLAN Auth decision, BUSINESS.md §2/§7/§8.5, both CLAUDE.md files, `.env.example`, README, and the private `mirafold-relay/README` all cite `provider-policy.ts`. → PLAN-ARCHIVE.md.

- [x] **Step R.4k — Onboarding honesty + local-model discoverability** — done 2026-07-10; live-row endpoint/model `detail`, a named local-model signpost under the picker, where-to-get-it credential links, and the Codex subscription "could change" disclosure (removed by Phase PSC, 2026-09-09). Verified Tier 1 + Tier 3. → PLAN-ARCHIVE.md.

- [ ] **Step R.4l — Pre-release polish + fidelity intake** *(opened
  2026-07-13, the day of the first real-phone pass through the deployed
  relay; Kyle's explicit instruction: document now, fix NOTHING yet)*
  - Goal: every rough edge Kyle has seen gets written down concretely,
    triaged, and scheduled — nothing carried in anyone's head. This is the
    same intake muscle R.5c formalizes for outside testers, started early
    on Kyle's own findings.
  - Known items so far (all reported 2026-07-13; each needs Kyle's
    concrete enumeration before it's actionable):
    1. **Phone viewport styling + small UX issues** — ✅ RESOLVED
       2026-07-22 over three same-day rounds on Kyle's real phone
       ("flabbergasted… looks incredible"); pinned in `phone.e2e.ts`. The
       theme pill is hidden on phone (the settings picker carries theme) —
       the Phase S pill lock is desktop-scoped, Kyle confirmed. Round
       detail → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
    2. **Desktop styling issues too** — "from the session to the
       fleetview": the session view AND FleetView both have styling
       problems in Kyle's eyes. Details owed; enumerate screen by screen
       with him.
       **Progress (2026-07-25, Kyle-directed session):** the workbench
       frame settled — the activity bar's border line runs unbroken from
       window top to window bottom, the status bar moved inside the
       workbench column (top border meets the line in a T; controls
       vertically centered in the bottom band); fleet rows dropped the
       status word (the dot alone carries state, sr-only text kept for
       screen readers) and the fleet page renders at 1.15× (phone reset);
       styles.css reorganized by surface (pure permutation, rule set
       proven identical); plus one real bug fixed — Fast Refresh re-runs
       `useMemo`, so every dev hot edit leaked an attached socket and
       inflated the fleet's viewport counts (Shell + FleetView now use
       `useState` lazy init).
       **Found, not fixed (same pass — each an equal-specificity CSS
       override killing an intended declaration; one-rule fixes):**
       (a) `.status-line`'s pulse is dead — the cross-cutting rise list
       overrides its `animation`, so the working line never pulses;
       (b) `.onb-agent`'s own transitions are dead — the theme-fade list
       overrides them (press/hover easing off-spec);
       (c) `.files-refresh`'s surface background is dead — `.files-btn`'s
       later `transparent` wins, so the floating refresh button is
       see-through over the rows it scrolls above.
    3. **Permission prompts diverge from terminal behavior — FIDELITY
       BUG, not polish.** Kyle: "permissions questions seem to work
       differently than they do in the terminal, breaking our fidelity
       commitment." The faithful re-skin is the product's core promise
       (never less than the terminal), so treat this as a bug with an
       investigation shape: reproduce per agent (Claude Code / Codex /
       Gemini CLI), write down the exact terminal behavior vs. what the
       shell does (which prompts appear, their wording, approve/deny
       semantics, session-scoped vs. permanent grants, where the answer
       is stored), then close each gap or document the divergence as a
       deliberate, disclosed exception. Specifics owed from Kyle: which
       agent(s) and which prompt flows he saw diverge.
    4. **Startup/onboarding flow redesign** — ✅ CLOSED: the design
       discussion happened and its outcome shipped as Phase N (2026-07-17),
       the four hard requirements carried into that charter verbatim.
       Original sketch + constraints → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
    5. **Pairing lands IN the session you paired from** — ✅ DONE
       2026-07-27 to the investigated shape (`&s=<id>` fragment hint,
       hash carried through the rewrite — mutation-tested). Decided: a
       refused-subscription device still lands IN the session, where the
       R.4i notice explains — never bounced to mission control. →
       PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
    6. **Phone session died after backgrounding** — ✅ FIXED 2026-07-25
       (`0c993e0`): the pairing stash is the device's, bounded by a 7-day
       expiry, so a browser-discarded backgrounded tab recovers its
       session with transcript. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
    7. **Swipe-to-open the Explorer on phone — DECIDED AGAINST 2026-07-25
       (Kyle):** iOS reserves a left-edge swipe for browser back-navigation
       and a page cannot reliably override it. Don't re-propose without a
       way around that. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
    8. **2026-07-28 whole-repo review leftovers** — (a) a daemon-initiated
       viewport drop reads as "desktop not reachable" on the phone; triaged
       nice-to-have (Kyle): ride the NEXT deliberate envelope revision,
       never a drive-by (head start: CLOSE_OVERLOADED 4004 already maps to
       a capacity message client-side). (b) `announcedTools` cross-turn
       retention — ✅ RESOLVED 2026-07-28, Kyle's call: turn-boundary
       clear, Tier-1-pinned. Full detail → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - Done when: each item above is enumerated concretely with Kyle,
    triaged (fix now / R.6 pre-release blocker / post-launch), and either
    fixed or explicitly scheduled — and the permissions fidelity item has
    a written terminal-vs-shell comparison behind whatever triage it gets.

- [ ] **Step R.5 — Entitlement + billing** *(vendor = Paddle per K.4; the
  build is done and live — see "Still open" at the end of this step)*
  - Goal: paying unlocks the relay, on launch day, with almost nothing
    standing between "want" and "paid."
  - **Vendor + shape (settled).** Phase K.4 replaced the original Stripe
    design with a **merchant of record — Paddle**; the Ed25519 entitlement
    token and the relay-side check were always vendor-agnostic and stood as
    built (Paddle's `trialing`/`active` map verbatim onto "admit when trialing
    OR active"). Pricing **$12/mo · $99/yr**, card-required **7-day free
    trial**, **cancel-at-period-end with no refund**, no money-back guarantee
    (deliberately rejected — the trial covers try-before-buy and a guarantee
    would re-add refund fees plus a revoke path) — all per BUSINESS §7, all
    verified native in Paddle. The original Stripe-worded build spec, the
    K.2-entity prerequisite (later withdrawn), and the pre-build "still owed"
    lists → PLAN-ARCHIVE.md ("Moved 2026-07-24").
  - **Relay `Origin` allowlist — DONE.** Code landed 2026-07-12
    (`RELAY_ALLOWED_ORIGINS`; unset = allow any, a wrong OR missing `Origin`
    refused with a clean close, `CLOSE_FORBIDDEN_ORIGIN` = 4006; daemon
    dial-ins carry no `Origin` and are never gated), and the production value
    was set 2026-07-13 (`https://app.mirafold.com`, live-probed; re-verified
    as surviving the 2026-07-19 redeploy). Closes the 2026-07-08 audit's
    finding #2 — the last "any stranger can open a socket" gap.
  - **Relay entitlement gate — DONE and ON in production.**
    `RELAY_ENTITLEMENT_PUBLIC_KEY` gates daemon dial-ins; the relay verifies
    signature + `exp` OFFLINE via `node:crypto` (no new dep, no vendor call,
    no state — it stays a dumb E2E-blind forwarder) and holds only the PUBLIC
    half, so it can never mint one. Refusal is a clean `CLOSE_UNENTITLED`
    (4007). Backstopped by `RELAY_ENTITLEMENT_MAX_TTL_SECONDS` (7d default)
    per the 2026-07-12 audit's B2.
    **The B2 launch blocker it carries is still live:** baking the default
    `MIRAFOLD_RELAY_URL` (see R.2) must land **with** the gate set, never
    before — an open relay with the gate off lets anyone squat the
    pair/connection caps and lock real daemons out.
  - **2026-07-22 — the BUILD landed across all three repos, and the whole
    path is proven live.** Kyle's two decisions: minting backend =
    **Cloudflare Pages Functions on mirafold.com** (KV state, Pages secrets)
    and token model = **permanent license key + auto-refresh** — checkout
    yields one `mf_…` key set once as `MIRAFOLD_LICENSE_KEY`, and the daemon
    exchanges it at `/api/entitlement` for **48h** Ed25519 tokens (refreshed
    at boot, every 12h, and force-refreshed once after a 4007), so
    cancellation cuts access within ≤48h — the accepted answer to the
    "revocation-before-expiry" refinement. Site: `functions/api/`
    claim/entitlement/paddle-webhook (HMAC-verified raw-body signatures,
    webhook-order-proof KV via an `occurredAt` guard) + the `/welcome`
    landing + CSP `connect-src 'self'` + a 7-test zero-dep suite incl. a
    cross-format guard that mints with WebCrypto and verifies with the
    relay's exact `node:crypto` calls. Shell: `server/relay/entitlement.ts`
    (override env wins outright; the license exchange **never throws or
    blocks the local product** — no token just means the gated relay refuses
    and relay-client prints the existing actionable line), dial-out header,
    boot mode line, a relay-stub gate knob so the send path stays CI-covered.
    Tier 1 **308** / Tier 2 **86**, incl. positive gated pairing against a
    real relay + daemon and the full license-exchange itest. Runbook executed
    the same night and **Kyle's real purchase went end-to-end** — live Paddle
    overlay on `/pay` (hosted checkouts are Paddle-gated; that pivot is
    recorded) → `/welcome` license key → daemon token exchange → paired
    through the closed gate. Per-repo build detail → PLAN-ARCHIVE.md;
    site-side detail + Kyle's runbook → `mirafold-site/PLAN.md` "R.5 billing
    backend".
    *No sandbox and no comped tokens, by decision (Kyle): Paddle is wired
    straight on the live approved account, the 7-day card-required trial
    keeps the end-to-end at $0, testers use the identical full-real flow, and
    past-day-7 charges are paid back personally. `scripts/entitlement.mjs`
    is ops/emergency tooling only.*
  - **Still open on this step:**
    1. The **Pro button → `/pay` link** swap on the site — *staged
       2026-07-30 on the site repo's `launch-flip` branch ("start free
       trial" + 7-day-trial badge, rendered and verified); merges to main
       at T-0, never before (the button must not go live ahead of the npm
       publish).*
    2. ✅ **The Paddle.js default-payment-link page — DONE 2026-07-28.** The
       dashboard setting still pointed at `/welcome` (the 07-22 setup's
       wrong target — no Paddle.js there, so Paddle's card-update /
       renewal-recovery emails dead-ended). Kyle repointed it to
       `https://mirafold.com/pay` — which was built for exactly this
       (Paddle.js auto-opens checkout on `?_ptxn=`) and was verified live
       the same day — ahead of the first real charges (his own trial
       converts ~07-29).
    3. ✅ Deploying the **phone app bundle to the site origin** — resolved:
       the static app origin is `https://app.mirafold.com` (its own
       git-integrated Pages project), live and serving the bundle since
       2026-07-13, rebuilt on every main push. *(Marked done 2026-07-30 —
       this line predated the separate-origin decision and had gone
       stale.)*
    4. The pre-public-launch hardening trio — claim window ✅ and revocation
       runbook ✅ (both 2026-07-23); the **genui-shell dependabot findings**
       ✅ **cleared 2026-07-25** (postcss bump `c660130` closed the last
       one — zero open alerts on the repo; see R.5b's sweep note).
    5. **token→account binding — deliberately deferred.** The license key IS
       the binding for now: sharing a key shares one subscription's access,
       and a lapsed-then-returning customer gets a NEW key (a re-subscribe is
       a new Paddle subscription id).
  - Done when: a REAL purchase on the live Paddle account (Kyle's own,
    riding the trial) unlocks pairing end-to-end, and expiry/cancellation
    re-locks it without breaking the local product in any way. *(Was
    "sandbox-mode purchase" — superseded by the 2026-07-22 no-sandbox
    decision above.)*

- [x] **Step R.5b — Release strategy, locked + EXECUTED (all three
  repos)** — ratified 2026-07-31 (every precondition measured, not read off
  a doc) and executed the same evening: both repos public, signed `v0.3.0`
  tag pushed → the provenance release workflow published
  **`mirafold@0.3.0`** (tarball sha256 `804bd065…`, SLSA attestation
  verified end-to-end, cold-install proven), quiet tester window Sat–Mon,
  the single announcement Tuesday 2026-08-04. The full ratified sequence,
  per-step execution record, and decision history (real-billing beta shape,
  ONE-splash, the quiet-flip amendment, CI/DCO/dependency-sweep/EAR flip
  mechanics, release provenance via npm trusted publishing) →
  PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - **Rollback levers, standing:** npm = re-point the `latest` dist-tag +
    `npm deprecate` (NEVER unpublish); relay = `fly deploy --image <prev>`;
    site = Pages one-click rollback (KV does not roll back with it).
  - **Tails recorded as owed at execution** (verify current state before
    acting on either): the hand-made GitHub Release for `v0.3.0` carrying
    the tarball SHA-256, and the BIS §742.15(b) email. The other execution
    tails (cross-repo relay itest, branch protection) are recorded done in
    Phase C.

- [ ] **Step R.5c — User-testing round before release (Kyle-led)** *(needs
  R.2 deployed + the phone experience end-to-end; gates R.7)*
  - Goal: real users other than Kyle drive real sessions — across the three
    agents, on real hardware and phones, through the deployed relay — before
    a stranger ever does at launch.
  - **Expect this to grow the roadmap.** It is near-certain that testing
    surfaces a batch of small, must-fix-before-release items; each gets
    logged and triaged into Phase R as an explicit launch blocker (its own
    R.5c-N sub-item or folded into R.6), not carried in someone's head. This
    step is the intake for that backlog as much as the testing itself.
  - Done when: the testing round is complete, every finding is written down,
    and each must-fix item is either fixed or explicitly scheduled as a
    Phase R blocker ahead of R.7.
  - **Tester-002 thread CLOSED 2026-07-30** — every concern resolved by
    standard practice, not bespoke exceptions: SECURITY.md ships in the
    package with a "Running it safely" section; the sole real blocker
    (supply-chain provenance) dissolved at the public flip. →
    PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - Finding #5 (2026-07-30, the live-Gemini check — LAUNCH BLOCKER, FIXED
    same day): Gemini CLI 0.53.0 stopped loading project settings in
    untrusted folders, so the adapter's auth selection was ignored. Fixed
    by the shell-owned once-per-workspace trust ask (P.6b,
    `server/security/workspace-trust.ts`), mutation-checked. **Standing
    caveat: Gemini is the most volatile of the three engines — re-run
    R.6's live-Gemini check after Google releases.** Full diagnosis, incl.
    the two measured negatives that each cost a round of wrong belief →
    PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - Finding #4 (2026-07-30, LAUNCH BLOCKER, fixed same day): `sendFile`
    with an absolute path 404'd the SPA fallback for every
    version-manager install (dot-segment policy); fixed with
    `{ root: DIST }` + a Tier-3 install-shaped pin. **The lesson that
    spawned R.6b: only exercising the packaged artifact from a realistic
    install path proves the packaged artifact.** → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - Finding #3 (2026-07-24, real phone — SERIOUS, fixed): a noopener new
    tab inherits neither fragment nor sessionStorage, so "new" on the
    relay path had no pairing code; `newSessionHref()` re-encodes the
    relay target (PR #6, deployed). → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - Finding #2 + sweep (2026-07-23): overlay cards had `max-width` but no
    `max-height` and overflowed short windows; fixed on the shared card
    idiom (onboarding's fix later refined into the fluid `--onb-squeeze`
    ramp, e2e-pinned). Settings/pair got the same two-line cap; internal
    scroll is the accepted behavior for the settings card at short heights
    (the theme picker's layout is Kyle-locked). → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
  - **Beta-tarball era mechanics + status (2026-07-23 → 07-25)** —
    invites SENT 2026-07-23 to 5–6 people (tarball + mirafold.com/beta;
    the private beta genuinely ran with real invitees — external fact,
    recovered 2026-08-19 from a stranded branch note), hand-sent tarball
    distribution, the testers-subscribe-FOR-REAL rule,
    the first finding (an untrue stand-in model label; Kyle's standing
    call: show NOTHING until the real model is known), 0.2.0 rebuilds, the
    npm-audit-noise investigation (testers never see it — npm skips audit
    on global installs; unfixable from our side and measured so), and the
    where-the-version-lives sweep (`package.json` is the single source —
    a bump touches nothing else). The channel itself is superseded by the
    public npm path (R.5b). Full history → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

  - **Do not run `npm install` in this repo** (learned 2026-07-25):
    `npm install --package-lock-only` silently rewrote `yarn.lock` —
    dropped every non-Linux platform entry (`@lydell/node-pty`, the agent
    SDK's darwin/win32 binaries) and all the integrity hashes. Restored
    from git and re-verified with `yarn install --frozen-lockfile`. Use
    yarn for every package operation, as CLAUDE.md already says; npm is
    for `npm pack` only.

- [x] **Step R.5d — Relay staging (nonprod) environment** — DONE
  2026-07-23; `genui-relay-staging` on Fly (auto-stop, idles at zero,
  ungated), deploy-workflow environment dropdown with per-environment
  app-scoped tokens, first staging deploy + full smoke passed. The relay
  is the only component needing a nonprod (real TLS, `fly-client-ip`,
  machine lifecycle); the flow: deploy a ref to staging → point a local
  shell at it → smoke + phone check → dispatch the same ref to
  production. Runbook: DEPLOY.md §6. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
- [ ] **Step R.6 — Launch prep (the week before; everything verifiable
  without publishing)** *(split out of the old launch-day mega-step
  2026-07-08 — same items, grouped so nothing hides mid-paragraph; nothing
  here requires `npm publish`, most of it requires R.2's deploy)*
  - Goal: on launch morning, R.7 is a three-move sequence, not a scramble.
  - **Availability posture (from the 2026-07-23 error-monitoring + DDoS
    review; uptime monitors on `relay.mirafold.sh/health` + `mirafold.com`
    are already live and tested on Kyle's UptimeRobot account):**
    - Verify the Cloudflare WAF rate-limiting rule on `/api/*` actually
      exists in the dashboard — it's step 4 of the billing runbook in
      `mirafold-site/PLAN.md` and the one item there never check-marked.
      `/api/entitlement` is the only public surface doing per-request work
      on attacker-suppliable input; the rule is the throttle in front of it.
    - [x] **DDoS acceptance + exit path — DOCUMENTED 2026-07-23** in
      `mirafold-relay/DEPLOY.md` §8: the accepted-risk position (stateless,
      E2E-blind relay; local sessions untouched; blast radius = remote
      uptime) plus the ready-to-execute Cloudflare-fronting shelf plan —
      DNS proxied to the Fly origin, `RELAY_CLIENT_IP_HEADER` →
      `cf-connecting-ip` (env-only, no code change), origin-bypass lockdown
      so the header can't be spoofed, optional CF rate rule. Document-only,
      as directed.
    - [x] ~~The next relay deploy must land before launch~~ **DEPLOYED
      2026-07-23** — `HEAD /health` + structured JSON event logging live and
      verified in production (typed refusal events observed; entitled daemon
      paired post-deploy). The smoke script gained `RELAY_ENTITLEMENT_TOKEN`
      support the same day (it predated the gate flip and couldn't fully
      pass against the gated relay; now it passes with a minted token and
      fails fast + actionable without one).
    - [x] **License-KV re-derivation check — ANSWERED 2026-07-23** (full
      writeup in `mirafold-site/PLAN.md` "KV durability"): license keys are
      minted random (`crypto.getRandomValues`) and stored ONLY in KV, never
      pushed to Paddle — so a lost `LICENSES` namespace is NOT re-derivable
      (status rebuilds from Paddle, but the key↔sub binding is gone, and a
      support re-mint yields a DIFFERENT key forcing every customer to update
      `.env`). Decision: a **periodic KV export** is the cheaper mitigation
      (owed pre-launch, not yet built); Paddle `custom_data` write-back is
      the noted self-healing upgrade if ever warranted.
  - [x] **npm install-scripts blocking — SOLVED at the root same day
    (2026-07-23):** recent npm blocks packages' install scripts by default,
    so upstream `node-pty`'s postinstall compile never ran and the daemon
    crashed at first boot (found in the beta cold-install check). Fixed by
    swapping to `@lydell/node-pty` (Kyle's requirement: no breakage, no
    manual workaround, ever): identical API, prebuilt binaries for six
    platform/arch combos as `optionalDependencies` — no install script to
    block, no toolchain needed on any platform. Verified: all tiers green
    (319/86/38, PTY bang tests included) + a cold tarball install under
    blocked scripts boots and spawns a real PTY with zero interventions.
    README native-module note updated; the welcome note's workaround
    section deleted.
  - [x] **Standing-secrets rotation runbook — WRITTEN 2026-07-23**
    (rotate-on-event policy, per-secret order + disruption window). The
    Pages-side three (`ENTITLEMENT_PRIVATE_KEY`, `PADDLE_API_KEY`,
    `PADDLE_WEBHOOK_SECRET`) are in `mirafold-site/PLAN.md` "Standing-secrets
    rotation runbook"; the deploy-side two (`FLY_API_TOKEN` per environment,
    and the relay's `RELAY_ENTITLEMENT_PUBLIC_KEY` half of the coupled
    entitlement-keypair cutover) are in `mirafold-relay/DEPLOY.md` §7. Key
    findings captured: the webhook-secret rotation is zero-downtime (Paddle
    allows multiple active `h1=` and `verifyWebhookSignature` already loops
    them); the entitlement-keypair cutover has no overlap window (the relay
    holds one key) so it MUST be rehearsed on the R.5d staging relay before
    production, with daemons self-healing via the 4007 refusal. Still owed
    as a BUILD (not a doc): the periodic KV export from the re-derivation
    finding above.
  - **Gemini CLI succession check (from K.3's re-verification, 2026-07-15):**
    Google stopped serving Gemini CLI requests for individual accounts on
    2026-06-18 and announced **Antigravity CLI** as the successor terminal
    agent (API-key/enterprise users continue on the legacy CLI for now).
    Verify our `gemini-cli` adapter still drives a real turn with an API key
    on current bits, and write down the Antigravity question (new adapter?
    rename? drop?) as a post-launch decision — the faithful-skin seam means
    it's one adapter either way, not a rewrite.
  - **Assets & copy** — **POSITIONING LOCKED (Kyle, 2026-07-23): NO
    competitor mentions, anywhere, ever. Act as if they don't exist —
    because they don't; no one owns this space like we do.** All copy stands
    on what Mirafold IS, never on a contrast with anyone else. This
    supersedes the earlier 2026-07-08 "competitive scan" framing below.
    - [x] **Public-beta framing (Kyle's call, 2026-07-29)** — *executed
      2026-07-30 where it could be: the README top carries the working
      phrase + the issue tracker as front door (`ac5fb39`), and the
      README's opening paragraph is now the crisp quotable definition the
      item below asks for (same commit). The site placements (hero
      install area + the post-flip `/beta` live note) are staged on the
      site repo's `launch-flip` branch, deployed at T-0. Kyle still tunes
      the exact words; launch posts carry the phrase per the drafts.*
      Original spec: the launch
      presents Mirafold as a **public beta**, stated plainly and
      consistently everywhere it speaks — ONE phrase (working draft:
      "Mirafold is in public beta — new, moving fast, and issues are
      wanted"; Kyle tunes the words) used in the README top, the site's
      hero/install area, the post-flip `/beta` live note, and every
      launch post; the GitHub issue tracker named as the front door for
      reports. The point is honesty as positioning: expectations set as
      "new, may have bugs" rather than implied maturity — the audience
      rewards the plain version over implied polish. Pairs with the 0.x
      version number (R.5b open call (i); 0.3.0 recommended). Pro stays
      purchasable — normal for a public beta and consistent with R.5b's
      real-billing beta shape.
    - Refresh the demo GIF with the phone beat (the §6 launch asset as
      originally imagined) — the phone beat must show a RENDERED COMPONENT
      on the phone (live checklist, chart, pinned widget), not a chat
      transcript on a phone.
    - Launch copy leads with "your terminal agent with a real UI —
      faithfully, whichever agent you run"; phone second.
    - **The README opening paragraph is a crisp, quotable, standalone
      definition of Mirafold** (it's what AI chatbots draw on when asked
      what the product is). Written purely as what it is — the faithful
      per-agent skin + generative UI + your-machine trust story — with zero
      comparison. NO "honest comparison" / "how is this different from X"
      FAQ — that item is REMOVED by the locked decision above. If asked "how
      is this different," the answer is what Mirafold does, stated plainly,
      not a competitor teardown.
  - **Launch-channel prep (added 2026-07-25 — Kyle: try basically everything
    feasible and worth the time; every channel below is $0 via its free
    route — paid placements exist at some of them but are advertising, not
    submission fees, and are not used):**
    - **Product Hunt** ($0): draft the listing + maker comment ahead of
      launch morning — launches run midnight-to-midnight Pacific and the
      first hours of votes decide surfacing. Fires launch day with the rest
      of the splash (added to R.7's sequence).
    - **Dev-newsletter submissions** ($0, organic forms): TLDR / TLDR AI,
      JavaScript Weekly + Node Weekly (Cooperpress — Mirafold is a Node
      tool, squarely eligible), Console.dev, Changelog News. Submit all of
      them launch week; editors also trawl HN front pages, so a good HN
      showing compounds here.
    - **Lobste.rs** ($0, but posting is invite-only): seek an invite before
      launch; if none materializes, skip — don't chase it.
    - **GitHub discovery surfaces** ($0): once the repo is public, PR a
      one-line entry to the established awesome lists (the Claude Code
      ecosystem list, local-LLM tooling lists). Trending needs no action —
      a launch-day star spike feeds it on its own.
    - **Post-launch follow-ups, not launch-day** ($0): an Indie Hackers
      launch post (the solo-builder-ships-a-real-product story), and
      podcast pitches (Changelog, Syntax and the like — weeks of lead
      time; pitch once the launch gives a story to tell).
  - **Package & repo hygiene** (2026-07-07 friction log + 2026-07-08
    operability review) — **ALL DONE 2026-07-08:**
    - [x] Pin a `packageManager` field in package.json — `yarn@1.22.22`
      (matches the v1 lockfile; corepack now resolves a fixed yarn).
    - [x] Add `bugs` / `homepage` / `author` to package.json (author =
      "Kyle Serrecchia (github.com/kserrec)"; homepage/bugs = the GitHub
      repo for now — swap homepage to the R.2 domain once it exists).
      `npm pack --dry-run` re-verified: 9 files, ~264 KB, LICENSE + README
      in, `.github/` NOT shipped (not in the `files` whitelist).
    - [x] The then-current README's tarball footnote named the real prerequisites (`yarn`
      on PATH + a prior `yarn install`, since `prepack` runs `yarn build`)
      and the corrected size (9 files, ~264 KB — the real current number,
      not the ~259 KB estimate).
    - [x] Refresh the dated `DEFAULT_MODEL` suggestion in `.env.example` —
      now unset by default (Claude Code inherits its OWN configured model,
      the faithful-skin default) with a comment showing how to pin one
      (`claude-sonnet-5` as the example); no stale id shipped.
    - [x] GitHub issue template (`.github/ISSUE_TEMPLATE/bug_report.md`)
      leading with the SCRUB-two-secrets warning (`?token=` URL + relay
      pairing code) before any log paste; asks for `--version` and
      `MIRAFOLD_DEBUG=1`.
    - [x] Secrets sweep of the repo (relay-service included): `.env`
      gitignored + untracked; no secret-shaped strings in tracked files
      (only doc prose + the deliberate `OPENAI_API_KEY=local` dummy).
    - [ ] Dependency vulnerability audit right before publish (`yarn audit`
      / `npm audit` on the daemon AND `relay-service/`) — clear or pin
      anything flagged in `express`, `ws`, `react-markdown`, the agent
      SDKs, etc. (2026-07-08 security audit: the one item that can't be
      cleared offline; a known-vuln transitive dep is a real ship risk).
    - [x] **Cap the engine-supplied label length where it enters the wire**
      (2026-07-16 audit, hardening tier) — **DONE 2026-07-29**, and widened
      past the original model-label scope by that day's audit. `LABEL_CAP`
      (120) + `capWireLabels()` in `registry.broadcast()` bound
      `status.label`, `tool_use.name` AND `usage.model` at one choke point
      that covers every adapter, sitting BEFORE the replay ring, the cockpit
      derivation and every viewport — so replay and fleet snapshots inherit
      it. Why it stopped being "bloat insurance only": the 4.14 indicator
      moved the tool label into prompt-area CHROME, where growth widens the
      page instead of a scroll box — measured, a 200 KB label took the
      page's scroll width from 1,100 px to 1.6 M. The realistic source is
      not a corrupt engine but any third-party **MCP server** the user
      installed (`mcp__server__tool` names pass through verbatim). Second
      bound in CSS (`.activity-label` ellipsizes). Pinned: two Tier-1 tests
      (cap fires + ordinary labels untouched) and a Tier-3 layout test; all
      three mutation-tested.
  - **Real-hardware checks** (need R.2 deployed; none need the registry):
    - Local-model turn COMPLETION (Phase N.6 residual, 2026-07-17): the
      discovery→pick→configure path is fully verified (the picked model's
      prompt observed arriving inside Ollama), but the only model on the
      dev machine (1.7B, CPU) can't prefill an agent-sized prompt before
      the SDK request timeout. Drive one full turn through a
      picker-chosen local model on realistic hardware or with a
      realistically-sized model (docs table: qwen3-coder-class) —
      claude→ollama and codex→ollama both.
    - Scan the QR with a real phone through the deployed relay, drive a
      session, flip wifi→LTE mid-turn (owed by R.4 — now listed, not just
      owed).
    - ~~Relay cap sanity under real load~~ **✅ done 2026-07-19 (evening).**
      Per-IP cap (64) verified on the LIVE relay behind Fly — holds at exactly
      64, logs `per-IP cap reached (64) — refusing one source`, which also
      **confirms `fly-client-ip` reaches the process** (fired on the real
      client IP, not Fly's proxy IP). Global cap verified locally (holds at
      cap, reclaims on close). All read SERVER-SIDE (relay logs +
      `connections()`); a client-side harness was unreliable for the
      refuse-after-handshake pattern (relay `close(4004)`s just after the WS
      `open`, so the client briefly sees "open"). **That harness now exists and
      handles exactly that pattern — `mirafold-relay/scripts/load.mjs`, added
      2026-07-28 (`npm run load -- <staging-url>`).** It reads a refusal by
      waiting out a grace window after `open` instead of racing it, so an
      "open" that is about to be closed is counted correctly; four phases
      (connection ramp, frame-rate flood, byte-rate flood, slowloris) each
      report which cap fired at what threshold, and it exits non-zero when a
      phase hits NO cap. Validated against a deliberately tiny-capped local
      relay — reported thresholds matched the configured caps exactly, and the
      no-cap-fired path was confirmed to FAIL rather than pass. Run it on
      STAGING, never production (runbook: `mirafold-relay/DEPLOY.md` §6), after any
      cap retune or machine resize, and compare the numbers. The client can't
      tell the three capacity caps apart (all close 4004), so read the relay's
      own log line alongside it. Side effect: the live relay
      was **redeployed to current code** (had been v4/Jul-13 — all Phase-G+
      work was unshipped; now current + health-verified). Still NOT done (not
      blockers): the NAT'd-office many-users-one-IP case; a daemon-side check
      that a client cleanly surfaces the 4004 refusal (fold into R.4).
    - ~~Pre-handshake flood hardening (2026-07-12 audit, B3)~~ **✅ done
      2026-07-19 (evening).** `server.headersTimeout`/`requestTimeout`/
      `maxConnections` are set explicitly in `relay.ts` (were already wired as
      `createServer` options). Slowloris load-test PASSED against a local relay
      with dialed-down knobs: a frozen handshake is cut by `headersTimeout`, a
      *dribbling* one (writes a header byte every 400ms to defeat the headers
      timeout) is cut by `requestTimeout` at the total-request bound, while a
      real upgrade opens in ~40ms amid the flood and survives past both
      timeouts (they clear on upgrade), and the socket floor (`maxConnections`)
      bounds raw half-open sockets.
    - macOS and Windows cold-installs from the tarball; on the Windows
      pass, run `!dir` (the R.4f fix's real-hardware check).
    - The real `!sudo -v` password entry (Kyle — verified through the
      masked prompt earlier, killed before entry; only Kyle can finish it).
    - Kyle's final eyeball of the credential-less onboarding presentation
      (R.4b builds the fix; this is the last look at how it reads).
  - Done when: every box above is checked and the only remaining
    launch-blocking action is R.7's publish sequence itself.

- [x] **Step R.6b — The packaged-artifact pass (opened + done 2026-07-30,
  after the day's two blockers)** — `scripts/packaged-pass.mjs`: `npm pack`,
  `npm i -g`, then drive the INSTALLED global through onboarding, session
  creation, a hard reload of the session URL, generative-UI paint, the pin
  dock, the `!` PTY, the Explorer, and a standalone start of
  `dist-server/render-mcp.js` — nine checks, mock-forced, discovery off, no
  model reached. **9/9 on 0.3.0.**
  - Why it exists: both 2026-07-30 blockers (Finding #4's dot-path 404,
    Finding #5's Gemini folder gate) were invisible to all three tiers by
    construction — the checkout has no dot-segment, `yarn dev` serves the
    front end from Vite so the daemon's own routes never execute, and the
    cold-install check only read `--version`. Only an install shows them.
  - NOT wired into `yarn test:e2e` on purpose: it drives a global install CI
    doesn't have. It is a pre-release ritual — run it against the artifact
    about to ship, i.e. immediately before the R.7 publish.

- [x] **A turn that ends by `error` wedged the activity indicator forever —
  found and FIXED 2026-07-30** (chasing the Tier-3 flake below; the two are
  related in symptom, NOT in cause).
  - **The defect:** `server/sessions/registry.ts` treats `turn_end` OR
    `error` as terminal — that is what flips the session to idle and clears
    the burst gate. The shell's counter (`web/src/transcript/turn-busy.ts`) decremented
    only on `turn_end`. So any turn dying by error — an adapter crash, an
    engine killed mid-stream, a dropped frame — left the count permanently
    high: the indicator read "working…" for the LIFE of the session, on
    every viewport, while the daemon knew it was idle. **A reload did not
    heal it**, because replay rebuilds the same imbalance out of history.
  - **The fix:** the client mirrors the daemon's terminal set, and
    `Shell.tsx`'s error branch drops the indicator the way `turn_end` does.
    Tradeoff, stated in the code: with two turns genuinely in flight an
    error may read idle a beat early — which self-heals on the next activity
    frame, where the wedge it replaces never healed at all.
  - **Pinned:** four Tier-1 cases in `turn-busy.test.ts` (mutation-checked —
    reverting the terminal set fails three), plus a Tier-3 test driving a
    new deterministic mock scenario (`playTurnError`: `status` then `error`,
    no `turn_end`) through the live path AND a reload, in its own session.
    That converts a 1-in-4 heisenbug class into a test that always runs.

- [x] **The artifact-chain flake — ROOT-CAUSED AND FIXED 2026-07-30.** The
  Tier-3 wedge (`update-in-place artifacts survive the liveness tripwire`,
  ~1 in 4 in a full run, ~64% running `app.e2e.ts` alone) was
  `MockSession.interrupt()`: it calls `abandonTurn()`, which clears the
  ENTIRE timer table — including a queued turn's scheduled `turn_end` — then
  emits exactly one. One turn is orphaned, the shell's counter never comes
  down, and the indicator sticks on "working…" for the session's life.
  - **Proven, not inferred.** A socket probe: two overlapping turns + one
    interrupt → `{user_prompt: 2, turn_end: 1}`. The daemon's own verbose
    frame log showed the same imbalance server-side (22 prompts / 21 ends,
    zero `error`, zero `bang_end`), which ruled out transport, the replay
    ring and delta coalescing in one measurement.
  - **Two open turns is the NORMAL case:** the burst gate deliberately
    admits one mid-turn prompt (terminal parity), so the trigger is "type,
    type again, hit stop".
  - **Real adapters do not share the shape** — claude-code emits after the
    engine's abort settles, gemini-cli on child close, codex on stream end;
    each turn completes on its own path rather than through a shared timer
    table. That is why this stayed a fixture-only symptom.
  - **Fix + pin:** the mock emits one `turn_end` per open turn (floor of
    one, matching claude-code's deliberate extra after an abort), and
    `server/sessions/interrupt-turn-grammar.itest.ts` asserts the invariant
    over a real socket — every admitted `user_prompt` answered by exactly
    one `turn_end`, with an interrupt and without. Mutation-checked.
    **Verified: 0 failures in 8 runs of the file that failed ~64%.**
  - **What it cost, and the lesson:** most of a session, nearly all of it
    before the instrumentation existed. The trace
    (`web/src/transcript/turn-trace.ts` + `waitTurnIdle`'s two-sided dump) is what
    turned it from guessing into reading, and it should have been the first
    move rather than the fifth. Both halves stay in the tree for next time.

- [x] **Two timing-fragile Tier-3 assertions — resolved 2026-08-08 (N3).**
  Neither failure was a product-rendering defect. The activity test split a
  transient-element assertion across two Playwright calls, so a legitimate
  `turn_end` could remove the line between the wait and the read. Its own
  session now uses a permission request to hold the exact busy state under
  test. Mermaid's outer component never arrived at all: the shared session
  could inherit the preceding turn's one-follow-up prompt gate. Its test now
  owns a session while retaining the production lazy chunk, sandbox, CSP,
  postMessage, and parse-error paths. Focused repetition and two complete
  78-test browser runs passed unchanged; protected proof remains N3.4.

- [ ] **Step R.7 — Launch day (the M1+M2+M3 splash, one event)**
  - Goal: everything fires together and the signals start reading.
  - **Launch-week provider-terms re-check (K.3's standing item):** within
    the launch week, re-verify all three rows of `server/provider-policy.ts`
    against current provider documents and re-date the file — all three
    providers moved within H1 2026, and launching on a stale row is exactly
    the exposure K.3 exists to close. Includes re-checking the codex
    disclosed-gray-area row both ways: a written OpenAI allowance would let
    its caveat drop; signs of enforcement (the Anthropic pattern:
    server-side blocks first, docs later) mean flipping it to blocked —
    one line, the copy sits ready. *Added 2026-07-27 (external review):*
    also evaluate Anthropic's June-15-2026 credit-pool regime — paid plans
    now carry a dedicated monthly programmatic/"Agent SDK" credit pool
    (~$20–$200/mo by tier) spendable on third-party agents. Whether a
    faithful re-skin driving the official binary can legitimately ride it
    has no published answer (dated note in `server/provider-policy.ts`);
    it's a possible sanctioned subscription path — an OPPORTUNITY to
    verify with Anthropic in writing, never to assume. Until verified, the
    Claude subscription row stays blocked.
  - **Tracked-docs & history disclosure review (2026-07-15 audit):** before
    "repo public", read what actually goes public — the full git history plus
    tracked candor docs (`BUSINESS.md`, `PLAN.md`/archive: pricing strategy,
    provider-policy legal reasoning, negotiation-sensitive detail). Decide
    keep / trim / move-private for each; no secrets exist in history
    (verified 2026-07-15), this is a business-disclosure call, not a leak hunt.
  - **Theme guards: constrain token VALUES before accepting community theme
    PRs (2026-07-16 audit; partially closed by V.1, 2026-07-18):** the
    Tier-1 guards pin token names exactly but not all values — a
    contributed theme file could carry a working-but-weird value (e.g.
    `url(...)` in a color slot). *V.1's contrast floors now force every
    text tier, accent, and surface token (~18/theme) to parse as plain
    6-digit hex, so the remaining gap is only borders, the tinted
    families, and the misc tokens (overlay/selection/shadows, which
    legitimately use rgba()/shadow lists).* The shell CSP already blocks
    the fetch at runtime and a reviewer sees the diff, so this is
    belt-and-suspenders: add a guard asserting the REMAINING values parse
    as colors/alpha-colors/shadow lists, so `yarn test` rejects it
    mechanically. Matters only once the repo is public and taking PRs —
    land it with (or before) the public flip. ✅ **DONE 2026-07-30**
    (`7723010`, themes.test.ts): hex-only for every color slot (borders,
    tints, --bg-inset, --warn-bg-2 included), rgba() for
    overlay/selection, lengths-then-color layers for shadows, base.css's
    pinned set hex-only; `url()` mutations in a border slot and a shadow
    layer both verified failing loudly.
  - ~~**SECURITY.md: name the `!`-output → model path (2026-07-17
    audit)**~~ — **done early, 2026-07-23**: landed in SECURITY.md's
    "Known trust decisions" section, together with the Q.5 symlink
    residual of the `.env` guard (also now disclosed there).
  - Build, same day, in order: repo public → push the **signed release
    tag** (the R.5b release workflow publishes with provenance over the
    0.0.1 placeholder — no hand-run `npm publish`) → verify `npx mirafold`
    AND `npm audit signatures` against the real registry (the two checks
    that are unverifiable until publish) → post (X + Show HN +
    Product Hunt + r/ClaudeAI + r/LocalLLaMA with the "BYOK or fully
    local" line) with Pro purchasable from minute one. Same week, riding
    the splash: the newsletter submissions and awesome-list PRs prepped
    in R.6's launch-channel item (all $0).
  - Done when: a stranger can watch the GIF, install cold, run their own
    agent, pay, and drive it from their phone — all within the launch
    hour. Signals per BUSINESS.md §9 read concurrently from here.

---

## Phase N — Onboarding backend picker (opened + completed 2026-07-17; the R.4l item-4 redesign)

✅ COMPLETE — full bodies + dated status in PLAN-ARCHIVE.md ("Moved 2026-07-19").
Two-step onboarding: pick the agent, then how it's backed — every detected
credential (explicit choice replaces silent API-key-wins; server-validated)
plus running local model servers found by probing
(Ollama/LM Studio/vLLM/llama.cpp), dialect-filtered per agent, with a live
re-probe while the picker is open; per-session enforcement through each SDK's
own env/config. Live-verified on Kyle's machine.

- [x] **N.1 — Enumerate configured backends (server-side truth)** — done 2026-07-17. → PLAN-ARCHIVE.md.
- [x] **N.2 — Local model server discovery (the probe)** — done 2026-07-17. → PLAN-ARCHIVE.md.
- [x] **N.3 — Advertise backends on the wire (additive) + live re-probe** — done 2026-07-17. → PLAN-ARCHIVE.md.
- [x] **N.4 — The second-step picker UI** — done 2026-07-17. → PLAN-ARCHIVE.md.
- [x] **N.5 — Session creation honors the choice** — done 2026-07-17. → PLAN-ARCHIVE.md.
- [x] **N.6 — Live verification + docs reconciliation** — done 2026-07-17. → PLAN-ARCHIVE.md.

## Phase N2 — Native working-directory picker (opened + ✅ COMPLETE 2026-08-08)

✅ COMPLETE — full body + dated outcome in PLAN-ARCHIVE.md ("Moved 2026-08-08").
The startup screen keeps the launch directory as an editable default and adds
an operating-system folder dialog for local viewports. The request is bounded,
credential-scrubbed, never replayed, and refused over the relay; no dependency
was added. Protected Tier 1/2/3 checks, Cloudflare, and DCO passed on PR #22.

- [x] **N2.1–N2.6** — all done 2026-08-08 (picker service + local-only wire;
  onboarding browse control; regression proof; post-refactor executable-trust
  remediation; leaf-visible long paths; `.env`/Windows-opener closure).
  Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

## Phase N3 — Stable Tier-3 browser gates (✅ COMPLETE 2026-08-08)

- [x] **N3.1–N3.4** — all done 2026-08-08 (busy-state, Mermaid renderer and
  follow-tail re-arm proofs made deterministic; two unchanged full Tier-3
  runs 78/78 on PR #22). Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

## Phase V — Visual + fidelity gaps flagged by Kyle (opened 2026-07-17; ✅ COMPLETE)

Full bodies + dated status in PLAN-ARCHIVE.md ("Moved 2026-07-19").

- [x] **V.1 — Theme contrast pass (all six themes)** — done 2026-07-18; terminal-grade worst-case-surface contrast floors in the Tier-1 guard, hues preserved; seven-theme lineup settled (Mirafold house default; Standard dark + light; Solarized Light/Dark; Gruvbox Dark; Dracula); brand mark beside the empty-session greeting. → PLAN-ARCHIVE.md.
- [x] **V.2 — Codex (and Gemini) rendering + command fidelity** — done 2026-07-19; Codex chart-degradation root-caused (Codex hides MCP tools behind tool-search) and fixed (deferred-tools addendum + a deterministic mermaid backstop); `/model` re-skinned for BOTH Codex and Gemini from each binary's own catalog (Codex app-server JSON-RPC / Gemini ACP); Codex-on-OpenRouter probed. **Follow-up:** the `/effort` reasoning-effort scaffold landed 2026-07-19 (mock-built; TWO fidelity questions — per-model effort availability, and fold-into-`/model`-vs-standalone — pending a live Codex pass). → PLAN-ARCHIVE.md.
- [x] **V.3 — Truthful full-optionality Codex backend picker** — done 2026-07-19; every way codex can run is a picker row from config.toml ground truth (all `[model_providers]`), key-gated, provider carried on the wire, per-session enforced. → PLAN-ARCHIVE.md.
- [x] **V.4 — In-session ergonomics: a "new" button, prompt focus, terminal scrollback** — done 2026-07-20 (Kyle-directed, same day); `new` button beside home opening the startup screen in a fresh tab, `end` moved far right, caret starts in the prompt box on entering a session (never stolen from an open overlay or a live selection), and terminal-scrollback conditional autoscroll. → PLAN-ARCHIVE.md.
  - **⚠ The one thing still open:** the phone half of the scroll work is unverified by hand. Follow-the-tail detaches on a downward finger drag with **no minimum distance**, so a tap whose thumb wobbles a pixel (expanding a tool block, a pin button, a question option) silently stops auto-scrolling and the agent then looks stalled with nothing on screen explaining why. Kyle's call 2026-07-20 was to ship it and find out by hand. If it bites: require ~8px of travel before a drag counts as steering, in `onTouchMove` (`web/src/hooks/use-follow-tail.ts`) — a real swipe is hundreds of px, thumb noise is 1–2. The touch handlers are also **not proven necessary at all** (touch held correctly without them); they are kept only as a guard for iOS Safari, untestable on this machine.
  - **Note for anyone touching `use-follow-tail.ts`:** following scrolls **instantly, never smoothly**, and the reader's **input** is what detaches, not a position delta. Both were bought with a bug — a permanently in-flight smooth animation owned `scrollTop` and made the wheel inert during streaming. The trace and evidence are in commit `00288c6`; re-read it before reintroducing either.
- [x] **V.5 — The one-click picker row names its backing** — done 2026-07-20 (Kyle-directed, same day). Choosing Gemini started a session without ever saying an API key was what it ran on; `AgentInfo` gained an additive optional `kind` (set only when `live`) and the row renders `backingLine()` — the wire carries the *kind* as a fact, the client owns the wording, so the one-click row and the second step say the same words. Same day, Kyle's call: credential labels now use each vendor's OWN name — **"Gemini API key"** (not "Google API key" — that's the Vertex path), **"Claude API key"** (the API was rebranded from Anthropic API); the "ChatGPT subscription" / "OpenAI API key" asymmetry is OpenAI's own brand split, inherited deliberately and documented at `backendLabel`. → PLAN-ARCHIVE.md.
  - **The principle, worth keeping:** a single usable backend isn't "no choice to show," it's *a choice made on the user's behalf* — a menu you don't need can be skipped, but a decision made **for** the user must still be stated.
  - Considered and **rejected** for now: making the backend menu reachable from a one-click row. It costs a real restructure (the row is a single `<button>`; a nested button is invalid HTML) to answer a question the row's own label mostly pre-empts. Revisit only if a real user asks it.
- [x] **V.6 — The /model picker becomes real shell chrome (+ session polish batch)** — done 2026-07-22 (Kyle-directed, same day). Kyle hit V.2's fallback live: a Codex catalog past 4 rows degraded `/model` to a non-interactive list, where terminal Codex gives arrow-key selection at any size. Root cause named and fixed **structurally** — the re-skin had borrowed the agent-facing `question` component, **whose option cap is discipline on generated UI and must never bind a shell re-skin of terminal chrome**. Now an additive `picker` wire message + shell-owned `PickerBlock.tsx` (NOT a registry component): any row count, arrow/Enter/Escape captured globally from the idle prompt box, serving codex `/model`, codex `/effort` and gemini `/model` through one shared `emitModelPicker`. → PLAN-ARCHIVE.md. Same sitting, all Kyle-directed: question component option cap **4 → 6** (fidelity note: Claude Code's own AskUserQuestion still maxes at 4, so real agent questions stay ≤4 — the wider cap is headroom); the fresh-tab **white flash killed** (inline pre-CSS canvas paint in `index.html`, cleared by `main.tsx`); `.sb-pair` joined the 34px control row; and the **Tier-2/3 harness now scrubs the paid-tier env** (`MIRAFOLD_APP_URL`, `MIRAFOLD_LICENSE_KEY`, `MIRAFOLD_ENTITLEMENT_TOKEN/URL`) like credentials — a dev shell live-testing the paid path had relay itests dialing the real billing backend (one hung 45+ min).
  - **Ops lesson, recorded:** two sessions sharing one checkout DO cross-contaminate commits — whichever commits first sweeps up the other's in-progress edits.

## Phase A — Accessibility (opened 2026-07-20; ✅ COMPLETE 2026-07-21)

> **Correction 2026-07-30 — A.4's page was NOT live for nine days**: the
> statement was committed to the site repo's `staged/` and never copied to
> `public/` at the blackout lift, while this plan recorded it done.
> Restored, footer-linked on every page, sitemapped 2026-07-30 — measured
> live: 200. The lesson is the umbrella's own: a page's existence is a fact
> about the world, not about a plan. Full note (incl. the refreshed
> known-limitations wording) → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

Kyle's directive, verbatim: *"i want mirafold to be friendly to all people
capable of using it and to be ada compliant."* The ADA names no technical
standard for software, so the operative target is **WCAG 2.1 Level AA**.
All five steps done 2026-07-21 (Tier-1 307 · Tier-3 35 at close); full step
bodies, the whole Orca-walk log and the axe-sweep detail → PLAN-ARCHIVE.md
("Moved 2026-07-24"). What shipped: two `.sr-only` live regions
(`Announcer.tsx` — polite `role=status`, assertive `role=alert`) announcing at
semantic boundaries with the transcript held at `role="log"` +
`aria-live="off"`; dialog semantics + `useFocusTrap` + `.behind-dialog`/`inert`
sibling-hiding on all three overlays; the FleetView stretched-link card;
`speechFromMarkdown()` so the turn-end announcement speaks prose, not raw
markdown; and the public statement (A.4).

**Standing rules that outlive the phase — do not re-open:**

- **Contrast is done.** V.1's terminal-grade floors (strong ≥12 · fg ≥11 ·
  body ≥10.5 · mid ≥8.5 · dim ≥7 · dimmer ≥5.5 · faint ≥4.5 · accents ≥4.5)
  clear AA by roughly double at the *faintest* tier, on all seven themes,
  Tier-1 enforced against every real text SURFACE (not just `--bg`). Nothing
  owed.
- **The permission prompt does NOT move focus — LOCKED (Kyle, 2026-07-22).**
  His words: *"it violates normal browser behavior - don't do it."* The final
  shape is assertive announcement + Tab-reachable Allow/Deny. Never
  re-propose focus moves here, including "safe" conditional variants
  (move-only-when-input-empty, jump-to-bar shortcuts) — those were presented
  and declined.
- **Kyle's standing a11y rule:** *"i'm down with EVERY standard pattern for
  accessibility we can add so long as it doesn't change the interface or
  functionality for non-disabled users, only then do i want to be
  consulted."* Also in assistant memory as [[a11y-standing-rule]].
- **The screen-reader walk is fully automatable on this box** — no human ear
  needed. Recipe (Orca `--debug-file` + CDP via the claude-in-chrome
  extension + AT-SPI `doDefault` foregrounding + filtering the CLI's
  terminal-title flood out of the log) is in [[orca-testing-mirafold]].
- **Other screen readers deferred post-launch, Kyle's call 2026-07-22.**
  NVDA/JAWS (Windows) and VoiceOver (Apple) were never walked — each needs
  hardware we don't run. Not a launch gate; A.4's statement already words the
  scope honestly ("most thorough with Orca on Chrome").
- The automated regression guard for all of it is **C.2** (axe-core, Tier 3).

- [x] **A.1 — Live regions: streaming agent output is announced** — done 2026-07-21. → PLAN-ARCHIVE.md.
- [x] **A.2 / A.2b — Every control is a real control (incl. Onboarding)** — done 2026-07-20. → PLAN-ARCHIVE.md.
- [x] **A.3 — Focus management + the manual keyboard pass** — done 2026-07-21. → PLAN-ARCHIVE.md.
- [x] **A.3b — FleetView rows: nested interactive controls** — done 2026-07-20 (stretched-link card pattern, resolved by the standing rule above). → PLAN-ARCHIVE.md.
- [x] **A.4 — Public accessibility statement** — drafted + wired 2026-07-21 in `mirafold-site`; claims **partially conformant, self-assessed**, with known limitations named. Footer-linked on every page + in `sitemap.xml`.
  - **⚠ Still open, Kyle's call (flagged 2026-07-21, NOT applied):** dogfooding
    the site through axe found **two real WCAG-AA contrast failures on the
    marketing site itself** — `footer > p` `--faint #58627a` on `--bg-2` =
    **3.12:1** (fix `#798195`) on *every* page including the accessibility
    page's own footer, and index's `.copy` button `--dim #7b8698` on
    `--surface-3` = **4.32:1** (fix `#838d9e`). Both are shared brand tokens,
    so recolouring them is a visible change to Kyle's site design — outside
    the standing rule, his sign-off. Tracked in `mirafold-site/PLAN.md`.
---

## Phase KB — Keyboard power-user layer (opened 2026-07-22; candidate pre-launch, the vim-user wedge)

Distinct from Phase A: that phase is the *accessibility floor* (WCAG 2.1 AA —
can you reach everything by Tab). This is the *ceiling* — never needing the
mouse OR the Tab-slog: fast, discoverable keys plus a prompt box that speaks
vim. It targets exactly Mirafold's terminal-native wedge, so it reads as
identity, not polish. Not yet sequenced against C/D/etc.; steps get written
(Goal/Build/Files/Done-when) when Kyle slots it. Full breakdown + the
post-launch depth live in **POST-RELEASE.md** ("Keyboard power-user layer");
this note is the pre-launch pointer.

The two governing constraints (both Kyle's, 2026-07-22) turn out to point at
the *cheapest* architecture, not a costlier one:

- **Nothing changes for non-vim users** — verbatim Kyle's standing A.3 rule.
  Satisfied structurally: prompt-box vim mode is an opt-in setting, **default
  off = today's exact `<textarea>`, element unswapped**; global shortcuts fire
  **only when focus is not in the prompt**, so a user who lives in the prompt
  never triggers one.
- **Mirror how vim users already work in a terminal** — so the decisions are
  easy. The same focus-state rule *is* the modal mapping: typing a prompt =
  insert mode, `Esc` out = normal mode where shortcuts wake. ~80% of "modality"
  falls out of focus state with no mode system invented.

Candidate pre-launch slice (the identity part, ~1.5–2 wks, mostly hung off
machinery that already exists — the overlay pattern, `useFocusTrap`,
`useEscapeKey`, and the bus actions `interrupt`/`create`/pin):

- **Focus-visibility fixes** (hours). Reveal-on-hover controls must also reveal
  on keyboard focus. Confirmed gap: `.pin-btn` is `opacity:0` (styles.css:187)
  revealed only by `:hover` (styles.css:191) — a keyboard user Tabs onto an
  invisible button (WCAG 2.4.7). Add a `:focus-within`/`:focus-visible` reveal;
  sweep for siblings. Invisible to mouse users → under Kyle's standing rule.
- **`?` shortcuts overlay** (~½ day) — static keymap list, reuses the overlay +
  focus-trap machinery.
- **Command palette + core bindings** (~2–4 days) — a shell-owned overlay
  (leader `:` or Space) calling the existing bus actions; gated to
  focus-not-in-prompt.
- **Prompt-box vim mode** (~4–6 days, the long pole and the only real
  integration risk) — mount CodeMirror-with-vim in place of the textarea *only*
  when the setting is on, preserving auto-grow, Enter-to-send, the `❯` glyph,
  and all seven themes.

The ~3 small picks the terminal doesn't answer for you: Enter-in-normal-mode
(→ always send from the prompt), leader key (`:` vs Space), and focus-gated
shortcuts (v1) vs a true app-wide normal mode (post-launch). None
controversial.

---

## Phase C — CI/CD (opened 2026-07-20; ✅ COMPLETE 2026-07-21)

Before this phase there was no CI in any repo — verification was Kyle running
the three suites by hand. Both steps done 2026-07-21 and **both PRs merged
2026-07-22** (`mirafold/mirafold#1`, `mirafold/mirafold-relay#1`); full step
bodies + dated history → PLAN-ARCHIVE.md ("Moved 2026-07-24").

- [x] **C.1 — Stand up CI** — GitHub Actions live on both code repos. Shell
  (Node 22/yarn): typecheck + Tier 1 on every push, a separate integration job
  (Tier 2 + Tier 3 headless Chrome) **on PRs only** (Kyle's call, `a771110`).
  Relay (Node 20/npm): typecheck + unit. Actions on v5 both repos.
- [x] **C.2 — axe-core in Tier 3** — `axe-core@4.10.2` scans 5 surfaces, fails
  the build on serious/critical; verified it catches a real regression, then
  reverted. Exceptions list empty. This is Phase A's regression guard.

**Standing rules and carried-forward items:**

- **No provider credential ever goes in repo secrets — absolute.** Tier 4 is
  excluded from CI for exactly this reason; the harness forces credentials
  empty → `MockSession`, so there is no API spend and no live-model flakiness.
  Both workflows run `permissions: contents: read`.
- **Deployment is manual-dispatch only — Kyle's standing directive**, and it
  governs all future CD work in every repo (his job's `on-prod.yml` pattern: a
  human clicks *Run workflow* and picks the ref; nothing deploys on
  push/merge/schedule). Scaffolded for the relay in
  `mirafold-relay/.github/workflows/deploy.yml` (`9162fa1`), with the R.5d
  staging/production environment dropdown on it.
- ~~**Owed at the public flip (carried in R.5b):** re-enable the cross-repo
  relay itest.~~ ✅ **DONE 2026-08-02.** Both exclusions are gone from `ci.yml`:
  its two jobs check this repo out to `mirafold/` and
  `mirafold/mirafold-relay` to `mirafold-relay/` — siblings under the workspace,
  the same shape as a dev machine — then `npm ci` the relay, typecheck the
  **full** `tsconfig.json`, and run Tier 2 as plain `yarn test:server`. The
  relay needs its own install because module resolution walks up from
  `mirafold-relay/src/` and never reaches this repo's `node_modules`. The relay is
  public since 2026-07-31, so the default `GITHUB_TOKEN` reads it with no added
  secret.
  - **The checkout tracks the relay's default branch on purpose.** Pinning a
    ref would blind the contract guard to exactly the drift it exists to catch.
    Accepted consequence: a contract-breaking push to `mirafold-relay` turns
    this repo's CI red. That is the alarm working.
  - **Audited 2026-08-02, sound.** `ci.yml` runs on `pull_request` (not
    `pull_request_target`), grants `permissions: contents: read`, and
    references **no secrets at all**, so a fork PR gets a read-only token and
    nothing to steal. `release.yml` — which holds `id-token: write`, the npm
    trusted-publishing credential — runs only on tag pushes and manual
    dispatch and deliberately kept the single-repo checkout, so the new
    cross-repo checkout can never run in the job that can publish. The relay's
    lockfile is v3 with integrity hashes on all 34 packages. Full dispositions:
    `mirafold-chat/SECURITY.md`, the 2026-08-02 entry.

- [ ] **Hardening: SHA-pin the GitHub Actions** *(from the 2026-08-02 audit —
  roadmapped, not urgent)*. All eight `uses:` across `ci.yml` and `release.yml`
  are tag-pinned (`actions/checkout@v5`, `actions/setup-node@v5`) rather than
  pinned to a commit SHA. A tag is mutable: if one were ever moved
  maliciously, CI would fetch and execute the new code — and `release.yml` is
  the workflow that can publish to npm. Pre-existing (the relay-itest change
  added two of the eight, it did not introduce the pattern). Fix is mechanical:
  replace each `@vN` with the full commit SHA plus a trailing `# vN` comment,
  and re-pin on deliberate upgrades. Do this before the repo starts taking
  outside PRs in volume.
  - **`release.yml` deliberately did NOT follow.** It stays a single-repo
    checkout using `tsconfig.ci.json`, so no other repo's branch can block a
    publish, and the one file that config excludes is a test that never ships
    in the package. `tsconfig.ci.json`'s comment was rewritten to state that
    new reason — its original one (the relay was private) expired at the flip.
  - Verified locally before and after: full `yarn typecheck` clean with the
    sibling present, `relay-service.itest.ts` **12/12**, and the whole of
    `yarn test:server` **142/142** in ~231s — 130 of which is what CI's
    `find … ! -name relay-service.itest.ts` used to run, so the change is
    strictly additive in coverage.
- **✅ Branch protection LIVE 2026-08-07** (the paywall block expired at the
  2026-07-31 public flip; landed via two rulesets, effective rules re-measured
  from the API after creation). `main`: required checks (Tier 1, Tier 2+3,
  DCO), no review requirement, repo-admin bypass for direct pushes, no
  force-push/delete — the exact shape recorded here on 07-22. `next` (created
  2026-08-07 at `main`'s head): PR-only entry (0 approvals), same required
  checks, NO bypass for anyone. Feature branches stay unprotected; convention
  is to cut them from `next`. Commits headed for PRs need `git commit -s`
  (DCO now blocks). Still unwritten: the `release/x.y.z` mechanics.
- **✅ CI flake fully resolved 2026-07-23** (PR `mirafold/mirafold#5`): six
  flaky tests, three root causes, each reproduced under CPU pinning before
  fixing — **no product code changed** (every fix was in test/harness code),
  proven by repeated green CI cycles on the real runner. Full four-cause
  breakdown → PLAN-ARCHIVE.md ("Moved 2026-07-27").
---

## Phase D — Decompose the Codex adapter (opened 2026-07-20)

At the 2026-08-11 refactor start, `server/adapters/codex/codex.ts` was **1,004 lines**
and carried at least five separable concerns. Size alone did not justify the
step; two separate 2026-07-20 bugs both lived in the seams between those
concerns — the engine-default lookup did not know what provider binding had
decided, and a non-fatal engine item was classified beside the fatal ones.

The local split now isolates the event mapper before Phase F widens Codex's
event vocabulary further.

**This is a pure refactor — zero functional change.** It is well protected:
298 Tier-1 tests, the Tier-2 and Tier-3 suites, and the Tier-4 live tier, all
green as of 2026-07-20 (318 Tier-1 as of 2026-07-23).

**2026-07-23 — pre-launch refactor pass** (unplanned maintenance, whole
repo): a behavior-preserving sweep landed shared helpers server- and
web-side (`errText()`, `handleSystemMsg()`, `finishTool()`, `ModalCard`,
`useArmedConfirm`, `DiffLines`, static `OFFERABLE`) plus one real bug fix
(Onboarding's 3s re-probe poll was reset every render by an unstable inline
`onRefresh` — now `useCallback`-stable). The architecture's accepted-duplication
list honored; all tiers green (318/86/37). Full detail → PLAN-ARCHIVE.md
("Moved 2026-07-27").

- [ ] **Step D.1 — Split `codex.ts` along its existing seams**
  - Goal: no file over ~400 lines, each concern findable by name, and
    `CodexSession`'s public surface (the `AgentSession` contract) unchanged.
  - Build: extract along the seams already visible in the file —
    1. **Provider + model binding** — `providerBinding`, `firstPartyOpenAI`,
       `needsEngineDefaultModel`, `applyEngineDefaultModel`. This is the
       cluster that produced the 2026-07-20 model-binding bug; it deserves to
       be one named unit with its own tests.
    2. **The slash-command surface** — `runModelCommand`, `runEffortCommand`,
       `setThreadModel`, `setThreadEffort`, `restartThread`, plus the `EFFORTS`
       / `EFFORT_DESC` tables.
    3. **Event → WireMsg mapping** — `handleEvent` / `onItem`, the largest
       single block and the one Phase F will grow.
    4. **The rollout model lookup** — `resolveRolloutModel` + `rolloutDateDir`,
       already standalone exported functions with no `this`, so this one is a
       move rather than an extraction.
    5. **Prompt constants** — `CODEX_DEFERRED_TOOLS_ADDENDUM` and friends.
  - Keep `codex.ts` as the class + its lifecycle; the extracted units should be
    importable and testable without constructing a session where possible.
  - Files: `server/adapters/codex/codex.ts` → new siblings (`codex-binding.ts`,
    `codex-commands.ts`, `codex-events.ts`, `codex-rollout.ts` or as the seams
    suggest); `server/adapters/codex/codex.test.ts` imports follow.
  - Done when: `yarn typecheck` clean; `yarn test` still **318 pass / 0 fail**
    (count as of 2026-07-23)
    with no test rewritten to accommodate the move (import paths may change,
    assertions may not); `yarn test:server` and `yarn test:e2e` unchanged;
    `yarn test:live` still 2 pass / 1 skip; and one real subscription turn plus
    one real OpenRouter turn verified by hand, since those are the paths the
    binding cluster governs and no mock covers them.
  - **2026-08-11 integrated; live closure outstanding.**
    `codex.ts` is now 382 lines and retains `CodexSession`, its public
    `AgentSession` surface, test-observed thread state, and lifecycle. Named
    sibling modules now own provider/runtime binding, slash commands and prompt
    discovery, diagnostics, SDK-event normalization, prompt constants, and
    rollout lookup; none exceeds 250 lines. Existing public re-exports remain
    at `codex.ts`; D.1 changed no assertion or test file and added no
    dependency. PR #34 passed DCO, Cloudflare Pages, Tier 1, and the combined
    Tier 2/Tier 3 check before merging into `next` at `21b5f33`. Keep this step
    unchecked until its Tier 4 and manual subscription/OpenRouter done-when
    checks are actually completed.

---

## Phase F — Fidelity gap-close (from the 2026-07-07 parity evaluation)

Source: a parity evaluation of each adapter against its engine's **full** event
vocabulary — `@anthropic-ai/claude-agent-sdk@0.3.201` (38-type `SDKMessage`
union; the adapter handles 4), `@openai/codex-sdk@0.142.5` (vocabulary 100%
covered; the gaps are behavioral), `@google/gemini-cli@0.49.0` (stream-json
emitter read in the installed bundle) — then live-probed cheaply (Claude
subscription login, Codex ChatGPT login $0, one small Gemini flash call).
Every claim below marked "observed" was seen in a live run, not inferred.
F.1–F.4 are small, adapter-scoped, additive-protocol-only — sequence them
anywhere, including as pre-launch polish. F.5–F.6 are engine-surface
migrations: post-launch, demand-gated. Faithful-skin rule throughout: each
fix restores what that agent's *terminal* user already sees — nothing invented.

- [x] **Step F.1 — Slash-command output renders** — done 2026-07-08; buffered assistant text (e.g. `/context`) paints exactly once without double-rendering a streamed turn. → PLAN-ARCHIVE.md.

- [x] **Step F.2 — System-notice line (the UI must not lie in degraded service)** — done 2026-07-12; one additive `notice` WireMsg (retry | compaction | rate_limit | refusal) mapped from five SDK events in the claude adapter, drawn as a dim persistent notice line in RenderZone (silent on plain rate-limit `allowed`, so no spam). → PLAN-ARCHIVE.md.

- [x] **Step F.3 — Honest model label in the status bar** — done 2026-07-08; the adapters read the engine-resolved model (`system/init`, gemini `result.stats.models`) into `usage.model` instead of "default"/"auto". → PLAN-ARCHIVE.md.

- [x] **Step F.4 — Gemini honesty pass** — done 2026-07-08; a stderr-only non-zero exit surfaces as an `error` WireMsg instead of a silent turn. → PLAN-ARCHIVE.md.

- [x] **Step F.9 — Gemini session-id self-heal (a session-bricking latent bug, found in the 2026-07-23 refactor recon)** — done 2026-07-23. The adapter set `started = true` before the child confirmed anything, so a first turn that failed before Gemini persisted the session file (bad auth, missing binary, an early kill) left every later turn spawning `gemini --resume <id>` against an id that was never saved — which the CLI treats as `FATAL_INPUT_ERROR` (exit 42, zero stdout events, verified in the installed v0.51.0 bundle's `resolveSessionId()` AND by a credential-less sandbox repro): the Mirafold session was permanently dead, erroring on every prompt. Fix: the close handler now flips the id mode when a turn exits 42 with no events — the failure itself proves the flip direction ("no such session" ⇒ create next turn; the mirror fatal, `--session-id` "already exists" ⇒ resume next turn) — so recovery costs one failed prompt instead of the session. No timing assumptions about when Gemini persists, no stderr string-matching (exit code + zero-events is the whole signature). Three Tier-1 tests through the real spawn path: the brick sequence heals, the mirror heals, and 42-with-events (a different input error) does NOT flip.

- [x] **Step F.7 — Codex resolved-model label (closes F.3's codex gap)** — done 2026-07-16; the adapter reads the engine-resolved model from Codex's own rollout record (keyed by thread id; bounded poll; failure-silent; a configured `CODEX_MODEL` wins). Side-finding folded into F.5's rationale: the SDK vendors an older codex binary than the user's terminal, so SDK sessions can default to an older model. → PLAN-ARCHIVE.md.

- [x] **Step F.8 — `!` terminal parity + hardening** — done 2026-07-17 (Kyle: "we must never hide ANYTHING"); bang `cd` persists inside the workspace (EXIT-trap cwd handoff; an escape resets with the terminal's own notice), silent success renders "(completed with no output)", and the transcript reaches the agent immediately as its own turn (the engine's internal shell can't follow a bang `cd` — the one disclosed divergence). Same-day hardening: 0700 handoff dir, FIFO-stall gate, closing-fence escaping, 400ms bang throttle. F.3 extended: `session_created` carries the model label (status bar + fleet show agent → model from attach). SECURITY.md disclosure note queued under R.7. Tests in all three tiers. → PLAN-ARCHIVE.md.

- [x] **Step F.10 — Codex runtime/version parity hotfix** — done 2026-08-08;
  Mirafold now points the SDK at the user's installed Codex when present,
  retains the current SDK binary as fallback, and asks that one engine for
  both model catalogs. A live subscription prompt with Kyle's unchanged
  `max` setting resolved GPT-5.6 Sol and replied `ok`; focused tests (53/53),
  Tier 1 (536/536), typecheck, build, package dry-run, and production audit
  (0 vulnerabilities) passed. → PLAN-ARCHIVE.md.

- [ ] **Step F.5 — Codex app-server migration (approvals, streaming, visible
  reasoning)** *(post-launch, demand-gated — the big one)*
  - Goal: close the three live-confirmed divergences from terminal Codex, all
    rooted in the SDK's headless `exec` surface: (1) **no approval round-trip**
    — observed: in a cwd outside the user's trusted projects, headless Codex
    runs read-only with approvals disabled and *narrates* a refusal where the
    terminal would prompt; trust is location-dependent and invisible (our
    `workspace/` sessions work only because they sit under the trusted repo
    path). (2) **No streaming** — the reply lands as one buffered
    `item.completed` lump. (3) **Reasoning can be entirely absent** — observed:
    79 reasoning tokens spent, no `reasoning` item emitted at all.
    (4, added 2026-07-16 via F.7) ~~**the SDK vendors its own codex binary**,
    so sessions can run an older default model than the user's terminal
    codex~~ — closed by F.10 on 2026-08-08: SDK turns and catalogs now use the
    installed Codex when present, with the current bundled binary retained
    only as fallback. F.5 still owns the first three app-server divergences.
  - Build: drive Codex's **app-server** (JSON-RPC 2.0, the surface behind the
    VS Code extension — see codex.spike.md's original event table):
    `requestApproval` → `permission_request` (the browser bar + wire machinery
    already exist), `item/agentMessage/delta` → `text_delta`,
    `item/agentReasoning/delta` → `thinking_delta`, live command output.
    Inherit-don't-invent still governs: surface Codex's own approval
    semantics, never re-implement policy. Contract note (2026-07-08 design
    review): this is the first step to hit the binary-permission wall —
    `resolvePermission(id, boolean)` on the seam and allow/deny-only on the
    wire can't express "approve for session" or edited input; widening both
    (additively: an optional `options` field on `permission_request`, a
    richer response variant) is part of this step's work, not a surprise.
  - Done when: a gated command in an untrusted cwd raises the permission bar
    and proceeds on allow — exactly what the terminal does — and text/
    reasoning stream token-wise.

- [ ] **Step F.6 — Gemini ACP migration (thinking + approvals)** *(post-launch,
  demand-gated — the F.5 analog)*
  - Goal: terminal Gemini visibly shows its thinking; the stream-json emitter
    forwards only `text` parts (confirmed in the bundle source AND live with a
    forced-reasoning prompt: no thought events on a thinking-capable model).
    Approvals hit the same headless wall as Codex. The P.5 spike already named
    ACP as the upgrade path.
  - Build: drive `gemini --acp` (Agent Client Protocol, the surface Zed uses):
    `agent_thought_chunk` → `thinking_delta`, `session/request_permission` →
    `permission_request`. stream-json remains the fallback surface.
  - Done when: a Gemini session shows the folding thinking block live, and a
    gated tool raises the permission bar instead of failing silently.

---

## Phase Q — Test-suite bite (from the 2026-07-08 test-quality review)

Source: a critical read of all 28 test files in all three tiers against the
code they guard, asking one question — *which load-bearing behaviors could
regress tomorrow without any test failing?* The verdict on the existing suite
was good: the relay crypto tests are genuinely adversarial (tamper, replay,
reorder, reflection, wrong-key all asserted to fail), the relay itests prove
via a tap that the operator sees only ciphertext, the bang-secret test checks
absence from streams + replay + logs, and the adapter tests pin the full
event→WireMsg grammar including error paths. Almost nothing passes vacuously.
The gaps concentrate where the browser renders the trusted-shell boundary
(the pre-launch item is **Step R.4e** above) and in a handful of server
invariants held only by convention. Every step below is **test-only** — no
product code changes — and keeps the zero-test-deps rule (node:test + tsx;
DOM behavior is proven in Tier-3 headless Chrome, never jsdom). Sequence
anywhere; each is independent.

- [ ] **Step Q.1 — Render pipeline fails soft, and update-in-place is real
  in the DOM**
  - Goal: Step 1.4's promise — "a malformed instruction must never break the
    UI" — has three fallback layers in `RenderBlock.tsx` (unknown component,
    schema-failing props, crash → error boundary) and **zero tests**; the mock
    only ever sends valid renders. Client-side update-in-place is proven only
    at the wire (`session.itest.ts` asserts five frames share one id) — no
    test asserts the DOM holds *one* checklist rather than five, so a
    regression in `RenderZone`'s `findIndex` update path passes every tier.
    The pin machinery (pin → dock, live update while pinned, pins re-binding
    across a `zone_reset` replay) — a shell-owned affordance — is untested.
  - Build: a "render something malformed" mock hook (unknown component name +
    schema-invalid props for a known one), then Tier-3 assertions: the
    fallback block paints with the raw props visible, the zone keeps working
    afterwards; the existing checklist e2e additionally asserts exactly one
    todo-list block in the DOM; a pin e2e: pin a component, drive an update
    (dock copy repaints), reload mid-session (pin survives the replay),
    unpin returns it to the transcript.
  - Files: `server/adapters/mock/mock.ts` (malformed hook),
    `server/testing/e2e/app.e2e.ts`.
  - Done when: malformed instructions visibly degrade instead of crashing in
    a real browser, the five-frame checklist paints one block not five, and a
    pinned widget stays live across an update and a reload.

- [x] **Step Q.2 — Freeze the wire protocol in executable form** — done 2026-07-12; mapped-type golden fixtures for every WireMsg/ClientMsg variant: a missing fixture fails typecheck, a reshaped frame fails loudly — both teeth verified by experiment. → PLAN-ARCHIVE.md.

- [x] **Step Q.3 — Ring-buffer eviction and the resume boundary** — done 2026-07-12; five Tier-1 tests pin the exact eviction window and the `canResume` edge, verified to bite by mutation. → PLAN-ARCHIVE.md.

- [x] **Step Q.4 — Hostile-client sweep of `connection.ts`** — done 2026-07-12; a real-daemon garbage sweep of every ClientMsg case found + fixed two real bugs (a null frame could crash the whole daemon on the local path; the bang-id guard coerced non-strings into launching bangs). → PLAN-ARCHIVE.md.

- [x] **Step Q.5 — Pin the `.env` guard's edges** — done 2026-07-12; traversal + cross-cwd denials pinned across all four guarded readers, non-vacuous by weakening the guard. (Symlink bypass stays the documented accepted residual.) → PLAN-ARCHIVE.md.

- [x] **WATCH ITEM (2026-07-24): the follow-tail re-arm race — closed
  2026-08-08 by N3.3.** A real product race (scroll events lag the scroll a
  frame, so landing at the bottom mid-stream could measure "not at
  bottom"); downward intent that reaches the bottom now re-arms
  synchronously against pre-input geometry. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

---

## Phase UI — Core browser UI contracts (opened + ✅ COMPLETE 2026-08-16)

- [x] **Phase UI complete.** Added three isolated real-Chrome contracts for
  desktop multiline submission, settings-modal focus containment/restoration,
  and the two-click end-session safeguard through its mission-control redirect.
  No production or dependency file changed. Targeted Tier 3 was **3/3**;
  typecheck passed; Tier 1 was **840/840**; the full freshly built Tier 3 was
  **103/103** with the new tests discovered as 101–103. A same-day refactor
  removed one vacuous selector and its dead session-id plumbing; post-refactor
  targeted Tier 3 remained **3/3**, typecheck passed, and full Tier 3 remained
  **103/103**. Full verified baseline, dependency decision, implementation
  boundary, and completion record →
  **PLAN-ARCHIVE.md, “Moved 2026-08-16 (Phase UI — core browser contracts).”**

---

## Phase UIX — Cross-engine and visual browser gates (opened + ✅ COMPLETE 2026-08-16)

- [x] **Phase UIX complete.** Added a bounded Chromium/Firefox/WebKit journey
  plus committed Ubuntu-24.04/managed-Chromium baselines for onboarding, a
  settled desktop turn, and phone settings. The new `yarn test:ui` gate passed
  **6/6** with zero skips in 34.82 seconds after its production build; a
  deliberate changed-image probe was rejected and emitted actual/diff PNGs.
  Typecheck passed, Tier 1 passed **840/840**, and the freshly built full
  system-Chrome Tier 3 remained **103/103**, zero skipped. No shipped server or
  React module, runtime dependency, lockfile, or release workflow changed.
  A same-day test-only refactor centralized the repeated daemon/context/page
  lifecycle and mock-session entry, hoisted the visual capture policy, and
  stopped encoding a diff PNG for passing comparisons. Assertions, thresholds,
  browser coverage, and baseline PNG bytes stayed unchanged; post-refactor UI
  remained **6/6**, targeted Chrome contracts **3/3**, Tier 1 **840/840**, and
  full Tier 3 **103/103**.
  Full starting state, dependency/CI cost, implementation boundary, temporary
  local WebKit setup, and verification record → **PLAN-ARCHIVE.md, “Moved
  2026-08-16 (Phase UIX — cross-engine and visual browser gates).”**
  Review follow-up 2026-08-17: page-error capture now attaches before the
  first navigation (owned by `withFreshMockPage`, which hands the list to
  the test and appends it to any failure); a light-theme desktop
  baseline joined the three (4 PNGs); the visual half skips off Linux instead
  of failing; the cwd normalization keeps the LRM sentinels the real render
  uses; CI caches the managed browsers per `playwright-core` version and runs
  `test:ui:built` against the `dist` Tier 3 already built. After installing
  WebKit's apt host libraries on the workstation, the shipped `yarn test:ui`
  passed **7/7** (Chromium + Firefox + WebKit + 4 visual); Chrome contracts
  **3/3**. Same-day audit + test-audit: the onboarding baseline depended on
  the host having a display (the daemon advertised its folder picker →
  "browse…" rendered; proven red with `DISPLAY=` unset), fixed by pinning
  the visual daemon to `DISPLAY=""`/`WAYLAND_DISPLAY=""` and regenerating;
  six mutations of product code (Shift+Enter submit, focus-trap wrap,
  one-click end, duplicate KPI card, boot-time throw, 2 px CSS shift) each
  failed exactly the test that names them, and the boot-time throw now
  fails by its own message. Final: 10/10 across the branch's suites.

---

## Phase S — Theme system: six themes at launch (✅ COMPLETE 2026-07-16)

Six themes ship in the launch build — Light, Dark, Solarized Light,
Solarized Dark, Gruvbox Dark, Dracula — on plumbing that makes every later
theme a **one-CSS-file + one-manifest-row addition** (loading is glob'd,
swatches parse the theme file, Tier-1 guards sweep the directory — proven
by construction in S.5/S.6). All six steps done 2026-07-16, final parity
178/74/24; full charter + step bodies → PLAN-ARCHIVE.md. The **standing
rules that outlive the phase**:

- **The light/dark pill does not change AT ALL — LOCKED (Kyle, stated
  multiple times; re-affirmed emphatically 2026-07-16 after an "Auto"
  third state was misrecorded into S.3's original text and struck).** Same
  look, same two positions, same behavior — no tri-state, no Auto, no
  `prefers-color-scheme` following, no visual tweak of any kind. Its two
  positions select the two theme slots (light/dark), which with default
  slots is indistinguishable from before. The settings gear (S.4) is the
  phase's ONE new chrome affordance. Any future change to the pill
  requires a new, explicit decision from Kyle — never infer one from
  adjacent work.
- **Semantic tokens stay the vocabulary; native CSS only; Base16 is only
  the porting recipe.** The 41-token contract, the 7 pinned
  `--code-*`/`--diff-*` tokens (code/diff surfaces stay dark universally),
  and the slot→token recipe live in `web/src/themes/manifest.ts`, guarded
  by `themes.test.ts`. Themes never come in pairs; every theme is
  standalone, labeled `light` or `dark` only to answer which side of the
  pill selects it.
- Adding a theme: one file in `web/src/themes/` + one manifest row via the
  recipe. Before accepting community theme PRs at the public flip, land
  R.7's token-VALUE guard hardening.

---

## Phase L — Local models: zero-friction (ergonomics on top of Phase P)

Goal of the phase: someone running a local LLM uses their agent in Mirafold
as easily as a cloud user — inference never leaving the machine. **Local isn't
a Mirafold feature; it's a property of the agent.** A terminal agent that
can point at a local endpoint (e.g. Codex against a local OpenAI-compatible
server — Ollama / vLLM / LM Studio) already runs locally; Mirafold just
re-skins that agent, so a "local" session is just that agent configured for
localhost — **no LiteLLM, no shim.** This phase is only the ergonomics and
honest guidance. (Prereq: Phase P, and Step 1.4's render fallback so small
models degrade to styled text, not broken UI.)

**Posture (locked 2026-07-05):** best-effort support for *whatever* endpoint a
user's agent points at, with an honest heads-up that small/unusual local models
may misfire (tool calls, loops) and degrade to plain text. Don't gate on a
curated model list. Agent- or model-specific niceties (tuned prompts,
capability toggles) for the big popular ones can come **later**, as demand
shows which matter — not a launch prerequisite.

- [x] **Step L.1 — Documented local path** — done 2026-07-07; `docs/local-models.md` (Claude Code→Ollama, Codex→local providers), facts verified vs vendor docs and live on CPU. → PLAN-ARCHIVE.md.

- [ ] **Step L.2 — `--local` easy mode (post-M2, demand-gated)**
  - Goal: one command instead of a couple minutes — build only if setup
    friction shows up in the tracker.
  - Build: `npx mirafold --local` detects a running Ollama/LM Studio, lists
    installed models, and configures a local-capable agent to use it with sane
    defaults (no proxy). Status bar shows the active agent/model.
  - Note (2026-07-17): Phase N lands the detection substrate this step
    reuses (`server/local-models.ts` — the probe, dialect tagging, model
    catalogs) and the in-UI picker; what remains of L.2 is only the CLI
    flag ergonomics, still demand-gated.
  - Done when: on a machine with Ollama + a supported model, `--local` cold
    start reaches a working session with zero manual config.

- [ ] **Step L.3 — Per-session provider (stacks on 4.2, optional)**
  - Goal: mix providers in one daemon — Claude for the hard refactor, a
    local model for the log-tailing session.
  - Build: `create` (Step 4.2) accepts an optional `provider`/`model`;
    registry passes per-session env/config to the Agent SDK session; fleet
    view (4.6) shows each session's model.
  - Done when: two concurrent sessions run on two different providers and
    the fleet view distinguishes them.
  - Note (2026-07-10): the fleet view already distinguishes sessions by model
    (the model column, done this session). A user-testing pass surfaced the
    matching onboarding need — lead with the model/backend *source* (make
    local/open-source models first-class; let Codex pick subscription vs API
    key) — which folds into L.2/L.3, since it needs exactly this per-session
    provider/model choice.
  - Note (2026-07-17): **Phase N delivers most of this** — per-session
    backend choice at onboarding (N.5 is exactly the "registry passes
    per-session env/config" build). What remains of L.3 afterward is only
    whatever mixing ergonomics Phase N's shipped form still leaves wanting.

- [x] **Step L.4 — Diagnose intermittent Codex → Ollama real turns** — done
  2026-08-11; direct Ollama traces isolated cold prompt prefill plus Qwen's
  unbounded default reasoning (not an SDK event-delivery stall). Discovered
  local Codex sessions now offer explicit `/effort none`, retain inherited
  defaults until selected, end unfinished turns at an evidence-based eight
  minutes with actionable recovery, and fail unavailable endpoints clearly.
  Tier 4 pins an explicit 32K model so recency order or silent 4K truncation
  cannot false-green; valid full-context runs passed cold/warm/warm in
  385.9/90.3/90.3 seconds and a real unavailable endpoint failed in 4.9
  seconds. → PLAN-ARCHIVE.md.

---

## Phase E — Explorer (opened + ✅ COMPLETE 2026-07-24; Kyle-directed, promoted from POST-RELEASE.md)

The "Folder & file & diff view" intake entry, built: a shell-owned,
**read-only** browser of the session's working tree — file tree, file
contents, git diffs. All five steps shipped 2026-07-24 plus a
behavior-preserving refactor and a security audit; tiers **350/95/41**.
PRs #7 (E.1+E.2), #9 (E.3), #10 (E.4+E.5), #12 — all merged to main. Full
design charter, step bodies and dated status → PLAN-ARCHIVE.md ("Moved
2026-07-24").

The governing principles, which any later work here inherits:

- **Shell-owned and read-only.** The agent paints nothing here — same trust
  rule as the permission bar. No editing in v1; that persona belongs to the
  embedded-terminal-pane idea (POST-RELEASE.md).
- **Wire-native, per-viewport.** Additive protocol types over the existing
  WebSocket, never HTTP — remote/relay viewports have no HTTP path to the
  daemon, so wire-native means the phone gets this by construction. Replies
  carry a client-minted echoed `id`; never broadcast, never replay-buffered,
  no `seq`.
- **Jailed.** Every path resolves through `inside()`'s realpath containment
  against `entry.cwd` (the immutable session root, never `bangCwd`), with the
  `.env`/`.env.local` secret denial on top.
- **Diffs are `{before, after}`, diffed client-side** (`git show HEAD:path` vs
  the working tree, through the existing `diffLines` LCS differ) — hunk text
  never crosses the wire, no `@@` parsing anywhere.
- **Two presentations, one component set** (Kyle's calls): desktop = a
  collapsible LEFT side panel; phone (≤640px) = full-screen drill-in layers,
  explicitly NOT a bottom sheet. This claims the split-pane layout slot the
  embedded terminal pane will later share.

Accepted v1 limits, on purpose: ignored files are invisible in-repo
(`ls-files --exclude-standard` semantics); independently-capped diff sides can
overstate changes past the cap (truncation markers render prominently); full
`role="tree"` arrow-key grammar is deferred to Phase KB territory — buttons in
nested lists are tabbable and axe-clean.

**Security audit of the whole delta (2026-07-24): no exploitable
vulnerability.** One hardening landed same session (`FS_TREE_MAX_NODES` bounds
the non-git walk — a workspace of many empty directories could otherwise be
walked unbounded and synchronously), and one terminal-parity read-scope note
was recorded in SECURITY.md's known-trust-decisions (the Explorer's
`.env`-basename read scope matches the existing `Read` tool / `!cat`; the
daemon's own `.env` stays protected and the Explorer is narrower).
**Deferred, evidence-gated:** make the non-git walk asynchronous (yield to the
event loop) only IF the node cap ever proves too blunt — likely unnecessary.

**Security audit of the 2026-07-25 evening delta: one finding, fixed the
same session (`0ae994c`)** — the browser bundle inlined the ENTIRE
package.json (a default json import in `web/src/version.ts`); a named import
tree-shakes it, pinned by `bundle.e2e.ts` in Tier 3 and proved to bite.
**Kept deliberately, don't re-flag:** the pairing URL's `tabIndex={0}`
(Kyle's call — a keyboard landing spot on the URL; axe passes both ways).
**Considered and dismissed:** the full pairing code at 1.5× adds no exposure
(the QR above encodes the same secret). **Closed with evidence:** the
`@hono/node-server` advisory is unreachable (stdio MCP transport only; no
`serveStatic` in shipped bundles). Also verified clean: no raw-HTML sinks,
escaped agent labels, no `<a href>` pairing link, no secrets in commits, no
`.env`/source maps/install hooks in the tarball, reproducible builds. Full
narrative → PLAN-ARCHIVE.md ("Moved 2026-07-27").

**Desktop/phone frame — final shipped shape** (Kyle-directed polish pass
2026-07-24; Kyle-caught deviation restored 2026-07-25, `d8abc62`): desktop
gets a VS Code-style **activity bar** (files icon toggles the panel; the
tree leads with the checked-out root as its top node, path in tooltip;
fit-to-content panel width capped at 340px/42vw, 140px floor; refresh
floats bottom-left; back lives in the file view's path bar) — and the rail
is **desktop-only**: on phone (≤640px) it's hidden (shell + prompt box
full-width) and the toggle is `.sb-files` at the status bar's far LEFT,
boxed by its own separator one notch outside home — Kyle's chosen shape;
desktop DOM keeps home first (the locked 2026-07-16 order). Deployed to
app.mirafold.com. A same-session behavior-preserving refactor + delta audit
(no exploitable findings; hostile `<img onerror>` filename inert) rode
along. Round-by-round narrative + the measure-don't-eyeball lesson →
PLAN-ARCHIVE.md ("Moved 2026-07-27").

Post-v1 depth (editing, fs-watcher, syntax highlighting, changed-files
grouping) stays parked in POST-RELEASE.md.
---

## Phase M — Mission control (opened + ✅ COMPLETE 2026-07-24; Kyle-directed, promoted from POST-RELEASE.md)

The "Cockpit fleetview" intake entry, built: FleetView (4.6) grown into a true
cockpit — at-a-glance live state of every session, and acting on sessions from
the grid rather than only entering them. All five steps shipped 2026-07-24;
tiers **357/94/47**. **PR `mirafold/mirafold#8` merged to main** (CI Tier
1/2/3 + CodeQL green), follow-up passes via **PR #11**. Full design charter,
step bodies and dated status → PLAN-ARCHIVE.md ("Moved 2026-07-24").

What shipped: registry-derived live `SessionMeta` (activity + since, pending
permission queue, session usage, `createdAt`) on the existing per-viewport
`sessions` snapshot; three sessionId-addressed `ClientMsg` acts
(`answer_permission`, `interrupt_session`, `prompt_session`); enriched rows
with activity readout, compact usage, an in-place Allow/Deny line, an armed
two-click stop and a per-row quick prompt; phone-width folding; and the fleet
TAB as a signal (needs-you badge + counted title) plus the per-row viewport
count.

The governing principles, which any later fleet work inherits:

- **Shell-owned end to end.** Same trust rule as the permission bar: agent
  output never paints here, and every engine-derived string on a row renders
  as inert plain text — never markdown, never HTML.
- **Extends the watch_sessions path, additively.** Live state rides optional
  `SessionMeta` fields on the existing snapshot (never broadcast, never
  replay-buffered, no `seq`); grid acts are new sessionId-addressed
  `ClientMsg` types on the `end_session` precedent. No new stream, no new
  transport.
- **Agent-neutral by construction** — every field is derived in the registry
  from the WireMsg stream it already fans out. No adapter cooperation, no
  per-agent code.
- **Grid acts = viewport acts, same gates.** Acting from the grid grants
  nothing a local viewport couldn't do by attaching. The one carried gate: a
  REMOTE (relay) watcher may not drive a subscription-backed session (R.4i),
  so quick-prompt and permission-answer are refused when
  `remote && !allowedOverRelay(kind)`; interrupt stays ungated, like
  `end_session` (teardown, not model use).
- **Stable rows, needs-you first** (Kyle's ordering call): rows hold creation
  order so eyes can park on a session; sessions awaiting permission surface to
  a group at the top. The recency sort is retired on this page.
- **The archived-session fleetview stays unprecluded** — the `sessions`
  snapshot remains live-only; a future archived fleetview arrives as its own
  additive message + a second page section, never by reshaping this one.

Accepted v1 limits, on purpose: no live output preview on rows (Kyle's call);
no one-click default new-session (the picker stays the only create); usage
mirrors the status bar's exact rule (per-turn tokens summed, cost taken
cumulative); elapsed time ticks client-side from `since`. *(A third v1 limit —
permission-queue status stickiness hiding a second concurrently-pending
request — was hit in real use and FIXED in the 2026-07-24 evening pass below.)*

**Post-merge + evening passes (2026-07-24, PR #11 + `bb272da`) — the
standing outcomes:** the fleet.e2e ordering flake's real bug fixed
(`.fleet-activity` had no min-width — now `12ch`); the permission detail
rides the snapshot WHOLE (the 200-char cap removed — a grid approver could
miss a dangerous tail; pinned Tier 1+2), with the pending-permission mirror
capped at 25 entries (oldest evict — closest to auto-deny; evicted asks
stay answerable at the adapter; a flood can't grow snapshots unbounded);
the **concurrent-permission stickiness limit is FIXED** (queue entries live
until their OWN resolution via `registry.answerPermission`, aging out on
the adapter's own timeout clock; needs-you keys on pending asks OR status);
activity/usage moved off the row bar into a per-row caret-toggled sub-line
(centered-borderless tried and reverted — Kyle iterated live); viewport
counts drop immediately on navigation (`pagehide` closes the socket;
bfcache still reconnects); session idle timeout raised 60min → **4h**
(Kyle's call). Tiers at close 369/103/51. Full narrative → PLAN-ARCHIVE.md
("Moved 2026-07-27").
---

## The Explorer→panes→terminal arc (opened 2026-07-26; Kyle-directed, four phases, worked in stages)

One design conversation (2026-07-26) produced the next four phases. They are
deliberately **separate phases, implemented in stages, never as one push**
(Kyle's explicit instruction), in this **locked order**:

> **E2 (Explorer at scale) → W (live tree) → PN (panes) → TP (terminal pane)**

**2026-08-11 amendment (Kyle-directed):** the new Changes-review work below
now runs before the two remaining phases, PN → TP. This does not reorder or
combine those phases: CR.1 deliberately completes PN.1's reusable-file-view
seam, CR.2 uses one purpose-built review surface rather than PN's later tabbed
file panes, and PN.2/PN.3 remain the next general-pane work afterward.

E2/PN/TP is Kyle's stated feature order (lazy explorer first, then a pane to
view files, then vim in a pane); W slots second because its client half depends
on E2's lazy shape (the refetch unit becomes "expanded directories", not "the
one flat list"), and both PN and TP consume its change signal. None of these
gates Phase R — this is the dev-side track that continues alongside launch.

**Decisions from that conversation, recorded once here (the phases below
inherit them):**

- **The explorer stays read-only — no create/rename/delete in the panel,
  possibly forever** (Kyle). Editing arrives only through the terminal pane
  (TP), where vim owns its own buffers, swap files and conflict detection —
  Mirafold hosts an editor without ever being one. The Phase E "disk is the
  truth, refetch is always correct" property is therefore permanent.
- **No extension/plugin system, ever** (Kyle: doesn't think he'll ever want
  extensions needing special permissions). Consequence, and the reason the
  watcher stays simple: Mirafold-internal features are the ONLY subscribers
  to any file-change signal, so W can be doorbell-grade ("something changed →
  refetch") instead of VS Code's precise per-file event contract, which
  exists to serve third-party subscribers we will never have.
- **Native dependencies are acceptable** (Kyle) — ordinary for this class of
  package (esbuild, sharp, node-pty precedent). Each still passes the
  dependency test individually; costs named per phase.
- **The terminal pane is LOCAL-viewport-only, enforced daemon-side,
  fail-closed** (Kyle: desktop-only, never over the relay) — see TP.

## Phase E2 — Explorer at scale (lazy tree + multi-repo fidelity)

**Why.** Phase E's whole-tree bet (one flat capped listing, expand is
client-side) was right for its scope — one session rooted at one ordinary
repo — but Kyle's target use now includes **rooting a session at a
Projects-style folder holding several repos** (fleets of agents across
projects). That breaks the bet two ways: (1) when the root isn't itself a git
repo, the fallback walk reads no nested `.gitignore`, so every `dist/`/venv
counts against the 4,000-entry cap; (2) that mode has no git awareness at
all — zero status letters. The fix is VS Code's shape: **fetch lazily, one
directory per request**, and let git fidelity be per-nested-repo.

**Wire (additive, per the locked rule).** A new request/reply pair —
`fs_listdir { id, path }` → `fs_dir { id, path, entries }`, where entries are
one directory's children (name, dir/file/symlink kind, optional git status).
The legacy `fs_list`/`fs_tree` whole-tree pair **keeps working untouched** —
the app bundle (app.mirafold.com) and a user's daemon can be version-skewed,
so the old pair is the compatibility floor, never removed in this phase.

**Inherited from Phase E, unchanged:** shell-owned and read-only; per-viewport
correlated replies (never broadcast, never replayed); every path jailed
through `inside()` realpath containment + the secret-file denial; per-type
throttle. Caps become **per-directory** (entry count + path bytes per reply),
which is strictly tighter than the old whole-tree walk.

**Latency posture (relay/phone):** first expand of a folder is now a round
trip. Mitigations in-scope: cache fetched directories for the session,
prefetch root + first level on open. Phone drill-in maps naturally (each
layer = one directory = one fetch).

- [x] **E2.1–E2.4** — all done 2026-07-26, phase complete (additive
  `fs_listdir`/`fs_dir` jailed + per-dir-capped + token-bucket throttled
  (`FS_LISTDIR_MAX_PER_SEC` 32); lazy per-directory client store; per-repo
  git fidelity behind a TTL cache + one serialized git queue; `fs_diff`
  discovers the repo containing the file; the legacy `fs_list` old-client
  floor pinned as-is, never to be "fixed"). Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."
- [ ] **Open decision (recorded 2026-08-25, Kyle's call) — when the
  old-bundle floor retires.** Three code sites exist only for a browser
  bundle older than the daemon (the relay's app origin can serve a cached
  one): the whole-tree `fs_list`/`fs_tree` handler (`fs-handlers.ts`) and
  the two `LEGACY CLIENT` branches in `resolveChosenBackend`
  (`server/adapters/index.ts` — the by-URL endpoint choice and the
  by-kind configured-Claude choice). They share one support window and
  should retire together, in a release note, once no served bundle can
  predate the lazy tree and opaque backend ids. Nothing else in the repo
  depends on them; the client stopped sending `fs_list` in Phase E2.

### Deferred from the 2026-07-26 security audit — ✅ both landed with phase W

The E2 audit found **nothing exploitable**; two hardening items (neither
reachable at the measured 40 ms / <400-byte per-repo status cost) were
deferred into W and both shipped 2026-07-26, pinned + mutation-tested:
**W.H1** — a listing waits on its repo's status only up to
`FS_LISTDIR_STATUS_WAIT_MS` (300ms); on timeout the PLAIN listing ships and
one synthetic `fs_changed` decorates it when the slow status settles (one
owed bell per repo per connection; a degraded status rings nothing).
**W.H2** — the status cache stamps its TTL clock when the answer ARRIVES
(in-flight entries read as always-fresh, so every late caller coalesces).
Full bodies + original findings → PLAN-ARCHIVE.md ("Moved 2026-07-27").

### Step E.6 — the enlarge lightbox

- [x] **E.6 — ⤢ enlarge** — done 2026-07-28 (Kyle-directed; dimmed lightbox
  re-framing the SAME node so scroll survives; desktop-only; the lightbox-
  over-permission-bar layering is an accepted decision in SECURITY.md).
  Body → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

## Phase E3 — Explorer visual polish

- [x] **E3.1–E3.2** — done 2026-08-11, visually approved by Kyle; merged
  through PR #34 at `21b5f33`. Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

## Phase BC — Whole-codebase correctness closure

- [x] **BC.1 — the eight confirmed whole-codebase findings repaired** — done
  2026-08-11, each with a concrete regression; PR #35 merged to `next`
  2026-08-11 (`80911b4`). Body → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."

## Phase W — Live tree (the filesystem watcher; the refresh button goes vestigial)

**Why.** The tree self-refreshes only at agent turn-end (E.5), so anything
out-of-band — Kyle editing in another program, git in a terminal, and later
TP's vim edits, which happen with no agent turn at all — leaves it stale
behind a manual button. TP makes this load-bearing: without W, Mirafold's own
UI would cause disk changes its own tree doesn't show. Goal state: the button
**stays** (VS Code keeps one too — network mounts, missed events) but a user
should never *need* it.

**Design: doorbell, not precision.** One watcher per session on the daemon;
on any change, after a debounce (coalesce an agent's 40-file write into one
signal), push a small notification to attached viewports; the client
responds by refetching through the machinery it already has (E2's expanded
dirs; later PN's open file views). No per-file event contract — the
no-extensions decision above is what makes this sufficient, permanently.

**Dependency decision: `@parcel/watcher`** (VS Code's own choice). It passes
the take-the-dependency test on two grounds: native/platform code (a C++
addon over inotify/FSEvents/ReadDirectoryChangesW) and the load-bearing
capability Node's recursive `fs.watch` lacks — **exclusion patterns**, so
`node_modules`/`.git/objects` never consume inotify watches. Costs, named:
per-platform prebuilt binaries (~1 MB installed, no compile at install),
native supply-chain surface, a small transitive tree (micromatch-class glob
matching).

**Wire (additive):** one new server→client message, `fs_changed`, minted
from day one with an **optional best-effort `paths` hint** (capped list +
`truncated` flag; consumers must tolerate its absence — the doorbell
contract). The hint is nearly free now and is what lets PN/TP panes ignore
irrelevant bells later without ever reshaping the message.

**Robustness rules:** watch `.git`'s HEAD/index/refs (excluding `objects/`)
so commits and branch switches — which change statuses without touching
working files — still ring the bell (*true when the session root is the repo
root; a session scoped to a SUBDIRECTORY has its `.git` above the watched
root, so out-of-band commits ring nothing there and turn-end/the button stay
the floor — 2026-07-26*); watcher start/stop follows viewport
attach/detach per session; **failure degrades gracefully, fail-open to
today's behavior** — watch-limit exhaustion (ENOSPC) or any watcher error
surfaces one notice and leaves turn-end refresh + the button as the floor.
The E.5 turn-end refresh stays as belt-and-suspenders.

- [x] **W.1, W.B, W.A, W.2** — all done 2026-07-26, phase complete
  (`@parcel/watcher@2.6.0` + `server/sessions/workspace/filesystem/fs-watch.ts`; paths hint capped
  by count AND bytes (`FS_WATCH_MAX_PATH_BYTES` 16,000); `git-trust.ts` +
  `trusted-repos.json` neutralize the three probe-proven git execute vectors
  unless the repo is user-trusted; per-viewport `fs_changed`, client
  coalesced via `bellRefreshDelay`; every daemon git read runs
  `--no-optional-locks`). Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."
  **Standing caution (W.A): the execute-vector list is tied to which git
  commands the daemon runs — adding a new one means re-running the probe.**

## Changes review workspace (opened 2026-08-11; Kyle-directed)

**Product call.** The target user prefers the real terminal coding agent but
wants a more visual and functional interface than its native terminal UI. The
next feature is therefore a first-class, read-only review surface for the code
changing in the session: the existing Files view remains the answer to "what
exists in this workspace?"; Changes becomes the answer to "what differs from
Git HEAD, and what do I need to inspect?" This reopens only the diff-review
half of BUSINESS.md's former editing/diff-review non-goal. Mirafold still does
not become a code editor, and it never writes, accepts, rejects, reverts, or
attributes a working-tree change on the user's behalf.

**Original verified starting state (before CR.1)** → archived verbatim in
**PLAN-ARCHIVE.md, "Moved 2026-08-12 (Changes polish + branch closure)."**

**Honesty boundary.** The surface is named **Workspace changes** in its own
chrome and means exactly "this Git working tree versus HEAD." It must never say
"changes made by Claude/Codex/Gemini" because pre-existing edits, another
session, a terminal, or an external editor can share that tree. A Projects-style
session root groups nested repositories explicitly. Agent adapters, native
permission behavior, and how each agent edits files remain behaviorally
unchanged.

**Responsive contract (applies to every CR phase).** Desktop (>640px) opens a
wider Changes workspace beside the still-visible conversation; Files and
Changes share one auxiliary-workspace slot and are mutually exclusive, so the
UI never becomes Explorer + Changes + transcript. Mobile (≤640px) opens the
same data as a full-screen layer, one file at a time, with a vertical unified
diff, persistent back/file/change navigation, safe-area padding, ≥40px touch
targets, and no page-level horizontal overflow. Desktop and phone behavior are
both acceptance requirements, not a later responsive cleanup.

- [x] **CR.1–CR.14** — all done 2026-08-11/12 (shared file-view foundation +
  bounded `fs_changes`→`fs_change_set` query; the Changes workspace, desktop
  split + phone full-screen; conversational diffs; resumable review progress
  keyed to server-minted revision identity; ten bughunt repairs; branch
  security + test audits; terminal hunk navigation; resizable panel; gutter
  glyph; docked toolbar; select-hunk toggles; post-audit delta bughunt and
  audits). Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."
  **Standing note (CR.14):** hunk navigation's deferred scroll is redundant
  protection since CR.10's layout removed the blur-cancellation trigger —
  kept deliberately.

**WATCH ITEM (live):** one unattributed intermittent
full-ordered Tier-3 failure — observed 1-in-6 runs on 2026-08-12, failing
test unnamed (the first run's log was summary-filtered); every later run
keeps the complete TAP log, so the next occurrence names itself.
**2026-08-14 — it named itself, in CI:** PR #48's first Tier-2+3 run
failed exactly one test, **E2.4 "the Projects-root proof"**, a 30 s
`page.waitForSelector('.files-panel[role=dialog]')` TimeoutError at the
phone drill-in step (app.e2e.ts:2839). Same day the full suite passed
3× locally (the CS runs) with E2.4 green each time, so the 1-in-6-ish
intermittent read stands — now with a name and a stuck selector to
instrument. Not diagnosed or fixed this sitting (Phase CS's scope);
next occurrence: read whether the Files panel button was clicked but
the dialog never mounted, or the click itself was swallowed.

## Stylesheet decomposition (2026-08-12, Kyle-directed)

- [x] **Split the 5,639-line styles.css into an import spine + 15 surface
  files** — done 2026-08-12; pure relocation, proven byte-identical at the
  source and in the built bundle. Standing decisions: NO dedup/consolidation
  (small savings, real visual-regression risk), and NO phone-override
  colocation yet — it would dismantle the one-phone-block convention and is
  a separately-verified decision for later. → **PLAN-ARCHIVE.md, "Moved
  2026-08-12 (Changes polish + branch closure)."**

## Needs-you notifications (opened 2026-08-12; Kyle-directed)

**Product call.** The remote/away story is the product's spine — fleet view,
relay viewport, desktop app all assume the user steps away — yet every surface
so far answers "what's happening when I look?" and nothing answers "tell me
when I need to look." The next feature is OS-level notifications when a
session needs the user: a permission prompt appears, or a turn finishes. Scope
is the local tiers only (any open Mirafold page: local tab, desktop app, relay
viewport open on a phone — all the same Notification API code path). True
closed-browser Web Push (service worker + push service + E2E payload story) is
deliberately parked in Post-release ideas until the habit loop proves out.

**Triggers — exactly two, by design.** (1) A session enters `permission`;
(2) a session's turn ends (`busy`/`working` → `idle`). NOT per-tool chatter,
and NOT socket disconnects: a phone backgrounding its tab drops the socket
routinely, so a "disconnected" toast would train users to disable the feature.
Session-death notification waits until the wire carries a distinct exit signal.

**The suppression rule (most of the design).** A notification fires only for
state the user cannot already see: nothing fires while the firing tab is
visible (`document.visibilityState`), and gaining visibility closes every
toast that tab created. One notification per session (`tag` = session id), a
newer event replacing the older; a toast whose cause resolves elsewhere
(answered on another device, agent prompted from the terminal) closes itself
the moment the state moves on. Accepted v1 sharp edge: a hidden fleet tab can
toast about a session visible in another tab — same tag keeps it to one toast,
and cross-tab suppression is noted in Post-release ideas, not built.

**Trust boundary.** Notifications are shell-owned chrome: titles/bodies are
composed by the shell, and every engine-derived string (tool name, permission
detail) is carried as inert plain text into an OS surface that never
interprets markup. The preference is off by default; flipping it on is the
only thing that triggers the browser's permission prompt (never page load).
No secret ever enters a notification body — tool + detail are already
user-visible PermBar strings.

- [x] **NF.1 (engine + wiring) and NF.2 (settings + e2e) — BOTH COMPLETE
  2026-08-12**; full bodies → **PLAN-ARCHIVE.md, "Moved 2026-08-14 (post-SA
  prune — completed bodies)."** Standing gotcha kept from NF.2: tsx's esbuild
  keepNames injects a module-scope `__name` helper that Playwright serializes
  WITHOUT — init scripts / evaluated functions containing compiled classes or
  const-assigned arrows die on a ReferenceError, so in-page stubs are plain-JS
  strings (bit again in SA.1's e2e, 2026-08-14).

## File drag-and-drop input (opened 2026-08-12; Kyle-directed)

**Product call.** Kyle: take files in by drag and drop, like the terminal.
In a terminal that feature is mostly the TERMINAL EMULATOR's: dropping a
file inserts its shell-quoted path at the cursor, and the agent reads the
path with its own tools. A browser cannot do that — a drop hands over the
file's NAME and BYTES, never its real filesystem path — so Mirafold's
faithful equivalent is: catch the drop on shell-owned chrome, ship the
bytes to the daemon over the existing WebSocket in bounded chunks, stage
them in a per-session directory OUTSIDE the working tree (no tree
pollution — the terminal never copies into the repo either), and insert
the staged file's absolute path into the prompt. The agent then reads it
exactly as a terminal drop's path — zero adapter changes, agent-neutral by
construction, and the same mechanism makes drops work from a phone through
the relay, which a terminal cannot do at all. (Promoted from
POST-RELEASE.md's "Input augment" entry; clipboard PASTE of files/images
stays parked there.)

**Bounds.** Staging is `<random per-daemon mkdtemp root>/<sessionId>/` (0700, never a fixed name in shared tmp — 2026-08-26 audit);
v1 cleanup relies on the OS's tmp reaping (recorded decision — per-session
delete-on-end can ride later). Caps: `FILE_UPLOAD_MAX_BYTES` (10 MB
default, env), 2 concurrent uploads per connection, chunks bounded well
under `MAX_WS_PAYLOAD`, a 30s no-chunk stall reaper, sanitized basenames
(never a path), collision-suffixed. Uploads follow the prompt's relay
gate: refused on a remote viewport when the session's backend kind is not
`allowedOverRelay` — an upload is model input staging. Replies are
correlated per-viewport (echoed client-minted id, `CLIENT_ID_RE` grammar),
never broadcast, never replay-buffered. The drop overlay, progress strip,
and path insertion are shell-owned end to end; a staged path enters the
prompt via the existing draft-merge path, which never discards composed
text.

- [x] **FD.1 (wire + staging) and FD.2 (drop experience) — BOTH COMPLETE
  2026-08-12**; full bodies → **PLAN-ARCHIVE.md, "Moved 2026-08-14 (post-SA
  prune — completed bodies)."** Standing gotcha kept from FD.2: the drag
  listeners attach only after the session attaches — an e2e dispatch racing
  the mount fires into the void, so drop e2es wait for the session UI first.

## Paintings polish batch (opened + ✅ COMPLETE 2026-08-13; Kyle-directed)

- [x] **Fix batch + adoption instrumentation — completed 2026-08-13** (all
  tiers green). Full bodies → **PLAN-ARCHIVE.md, "Moved 2026-08-14 (post-SA
  prune — completed bodies)."** Standing decisions: **diagrams follow the app
  theme** (a diagram is a picture, not a code surface — the pinned-dark
  convention stays for code/console/diff only); one LOCAL
  `paint <component> agent=<agent>` log line at `registry.deliver()` makes
  paintings adoption measurable (nothing leaves the machine).
- Audit findings deliberately NOT fixed here (recorded, not lost): the two
  hand-kept `TOOL_DESCRIPTIONS` maps (render-tools.ts / render-mcp.ts) have
  drifted in wording with no guard test; no test pins Claude's
  `mcpServers`/`systemPrompt.append` registration; the stdio
  `emit_artifact` description omits the `mirafold.prompt/tool` sandbox API
  that the in-process description documents (Codex/Gemini can't author
  interactive artifacts); registry CSS half-lives in `08-picker.css`
  (housekeeping); HBar tooltip parks at `left: 40%`. Each is a candidate
  for a follow-up surfacing-parity step.

## Phase OC — OpenCode adapter (opened + ✅ COMPLETE 2026-08-13; Kyle-directed)

**Product call.** Kyle, from a 2026-08-13 market check: OpenCode (~195k
GitHub stars) is now the dominant open-source terminal agent and becomes the
fourth adapter. The feasibility spike is **`server/adapters/opencode/opencode.spike.md`**
(verdict GREEN) — its live-probe appendices remain the shape record.

- [x] **OC.0–OC.5 — ALL COMPLETE 2026-08-13**, live-verified same day
  (Kyle: "heyyyy it works"). Full step bodies → **PLAN-ARCHIVE.md, "Moved
  2026-08-14 (post-SA prune — completed bodies)."** Standing outcomes that
  bind future work:
  - **Raw HTTP+SSE transport, no SDK** (decision recorded in the spike doc:
    live shapes beat drifting generated types).
  - **Permission replies never send `always`** — that would persist approval
    state into the user's own OpenCode config (docs/ADAPTERS.md matrix).
  - **Zen OPENED by Kyle 2026-08-13** under the disclosed-uncertainty rule:
    `gateway` CredentialKind, local-only, NEVER relay-eligible, uncertainty +
    training-data disclosure shown (canonical row in provider-policy.ts).
  - ChatGPT login runs locally under its TRUE classified kind
    (`onBackendKind` → registry; `kindPending` refuses remote actions until
    verified).

## Gemini CLI support (sunset decision reversed 2026-08-14; Kyle-directed)

**Correction.** The 2026-08-13 deprecation rested on an inaccurate starting
claim: Google ended free/AI Pro/AI Ultra individual-account requests, not the
Gemini CLI itself. Google explicitly kept API-key and enterprise access
supported and the Apache-2.0 CLI maintained. Mirafold's adapter was never
removed and its API-key route is one of those retained paths, so Gemini CLI
remains supported. Phase **RF.1** removes the deprecation field, picker suffix,
session notice, future-removal item, and current-facing retirement copy. The
superseded decision body remains labeled as such in **PLAN-ARCHIVE.md**.

## Phase RC — Remote CREATE of OpenCode sessions (opened + ✅ COMPLETE 2026-08-13; Kyle-directed)

- [x] **RC.1–RC.4 — ALL COMPLETE 2026-08-13** (classify-before-create:
  `verifyBackendKind` seam + `attachOrReapClassified`, bounded 30s, races
  closed, 9 tests; a relay viewport can now CREATE an OpenCode session, not
  just attach). Full bodies → **PLAN-ARCHIVE.md, "Moved 2026-08-14 (post-SA
  prune — completed bodies)."** The seam is documented in docs/ADAPTERS.md.

## Phase SA — Subagent view (opened + ✅ COMPLETE 2026-08-14; Kyle-directed; plan signed off by Kyle, executed same day)

- [x] **SA.0–SA.4 + post-phase refactor, two bughunt rounds, security audit,
  and test-audit — ALL COMPLETE 2026-08-14**, full bodies → **PLAN-ARCHIVE.md,
  "Moved 2026-08-14 (post-SA prune — completed bodies)."** Shipped: live
  **subagent decks** (calm summary → expandable calls + narration), the
  parented-delta narration lane (opaque `parentId` on deltas + permission
  asks), and the OpenCode child-session mapping proving the lane
  agent-neutral — plus an OpenCode defect fix (child permission asks used to
  drop and hang). PR #47. The lane's standing rules for future adapters live
  in **docs/ADAPTERS.md §3**; the rendering/trust posture in
  **docs/ARCHITECTURE.md** and
  SECURITY.md; the decided vocabulary in GLOSSARY (*subagent deck*).

**The hard line (standing):** Mirafold DISPLAYS the agent's own coordination —
it never spawns or directs subagents itself (the homegrown-orchestrator trap).
*Mirafold shows coordination; it never performs it.*

**Deferred findings (recorded here so they're not lost):**
- **LATENT (bughunt 2026-08-14):** a `background: true` OpenCode child
  streaming ONE text part ACROSS a turn boundary would re-emit that part's
  full text (the per-turn part tracker resets, so the snapshot's suffix
  restarts at 0) — duplicated prose in its deck. Deferred because
  reachability is unconfirmed (requires the engine to spawn background
  children in stock config, itself unverified) AND a proper fix reopens the
  2026-08-13 flood-cap design (the part trackers are per-turn precisely to
  stay bounded); revisit if background children are ever observed live.
- **Test-audit deliberate skip (2026-08-14):** the deck component's
  replayed→no-elapsed wiring is pinned at the pure-function level only
  (`deckElapsedSeconds`); the one-line component wiring has no e2e of its
  own — a decision, not an oversight.
- **Codex subagents:** the engine HAS first-class multi-agent (collab,
  default-on since ~2026-02) but child inner activity needs app-server
  per-thread subscriptions — mapping deferred to **Phase F Step F.5**; the
  researched posture is recorded in docs/ADAPTERS.md's capability matrix.

## Phase RF — Pre-release findings closure (opened + ✅ COMPLETE 2026-08-14; Kyle-directed)

- [x] **RF.1–RF.3 complete 2026-08-14**, full body → **PLAN-ARCHIVE.md,
  "Moved 2026-08-14 (Phase RF — completed body)."** Gemini CLI remains a
  supported API-key adapter: the false deprecation field, picker suffix,
  session notice, future-removal item, and current-facing retirement claims
  are gone without changing its adapter behavior. OpenCode interruption now
  starts its grace deadline independently of the abort request; a missed idle
  forks context to a new session identity before the queue advances, with a
  bounded, disclosed fresh-session fallback. Focused tests and all release
  gates are green: Tier 1 **840/840**, Tier 2 **152/152**, typecheck, and Tier 3
  **100/100**.

## Phase CS — Self-serve subscription cancel (opened + ✅ COMPLETE 2026-08-14; Kyle-directed; plan signed off by Kyle)

**Why.** A Mirafold Pro customer who wants to stop paying currently has two
paths: the billing link in their Paddle receipt email, or emailing support —
i.e. Kyle, manually. This phase adds the third, first-class path: cancel (or
undo a cancel) from inside the product. Last feature before the next release
off `next` (Kyle, 2026-08-14).

**Decisions (all Kyle-signed 2026-08-14):**
- **Direct in-product cancel**, not a Paddle customer-portal link: the daemon
  calls new billing-backend endpoints with the license key as the bearer
  credential — the exact trust model `/api/entitlement` already uses. A
  portal deep-link was rejected: it would turn a leaked key into an
  authenticated door to a Paddle billing page (email, card, invoices),
  where the direct path exposes nothing but schedule-cancel/undo/status.
- **The license key stays the identity** (no accounts). Anyone holding a key
  can cancel its subscription — accepted: damage is capped at "doesn't
  renew" (end-of-period only, never lost paid time), it's undoable, and a
  leaked key already gives the strictly bigger prize (relay access billed
  to the victim).
- **End-of-period only, always** (`effective_from: next_billing_period`).
  One code path serves trial and paid alike: a `trialing` sub's next
  billing date IS the trial end, so cancel-in-trial = never charged, and
  cancel-while-paid = access through the paid period. Matches /terms and
  /refunds verbatim. No "cancel immediately" ever offered (no pro-rating
  exists, so it would only destroy paid access).
- **Undo ships too**: a scheduled cancellation is a pending
  `scheduled_change` on the Paddle subscription until the period boundary;
  `PATCH /subscriptions/{id} {scheduled_change: null}` removes it. The UI
  shows "cancellation scheduled for <date> — undo" for the whole window.
- **Placement: nothing cancel-shaped is ever passively visible.** A neutral
  "manage subscription" link inside the Connect-a-device card (the one
  place Pro already manifests) opens a subscription view — status line
  ("trial — first charge <date>" / "renews <date>"), and cancel as an
  action there, behind its own confirm step. Local viewports only (the
  card already is); shown only when the daemon runs on a license key —
  self-host, token-override, and unentitled daemons see nothing.

**Revocation needs no new work:** on cancel, status stays `trialing`/`active`
until the period ends; Paddle's `subscription.canceled` webhook then flips KV,
`/api/entitlement` starts refusing, and the ≤48 h token window does the rest —
exactly the promised behavior.

- [x] **CS.1–CS.4** — all done 2026-08-14 (three Pages Functions under
  `functions/api/subscription/`; `server/relay/subscription.ts` + the three
  additive client messages, `subscription` reply and `billing` hello flag;
  the manage-subscription view in ConnectDevice; PR #48 merged at `fe8a3cc`;
  Kyle drove the live cancel → scheduled → undo arc on his own subscription).
  Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)."
  **Still owed elsewhere (from CS.4's live finding):** the production Paddle
  key gained Subscriptions Write that day; the site repo's historical setup
  and rotation notes still describe it as read-only/claim-only and need a
  truth-sync before release documentation is considered closed.

## Phone workspace drawer (opened + ✅ COMPLETE 2026-08-18; Kyle-directed)

- [x] **One workspace toggle + unified drawer exit — completed 2026-08-18**
  (PR #52 → `next`; shipped in **v0.4.0**, 2026-08-19). Kyle's two asks: the
  status bar's side-by-side Files/Changes icons crowded a phone bar, and the
  two views exited differently (Files: top-right ×; Changes: top-left ‹).
  Landed: ONE `.sb-workspace` toggle (new `WorkspaceGlyph`) opens the
  full-screen drawer on the last-used view (Files until Changes is chosen);
  a **Files | Changes** switch (`WorkspaceTabs`, 40px targets) sits at the
  head of both panels in the title's place — the pattern VS Code web / GitHub
  mobile use (one place with sections); both views exit via the same leading
  ‹ at one x/y. Desktop untouched. Standing decisions: **no swipe-to-dismiss**
  (browser on a phone — never take over native gestures, Kyle 2026-08-18);
  the toggle is unreachable while the drawer is open (fixed, focus-trapped)
  so "toggle closes" is not a phone path — Esc/‹ are.
- Same PR, from the refactor/bughunt/audit/test-audit passes: the Changes head
  moved its count pill to row two (row one assumed a shrinkable title; the
  fixed-width switch collided with the pill at 320px) with icon buttons on
  row one; e2e geometry is read after the slide-in settles (`settled()`; a
  mid-transform boundingBox read 39.9999px and flaked ~50%); new 320px
  non-overlap + on-screen oracle `assertApartOnScreen` (e2e-harness), run in
  phone.e2e and on changes.e2e's 5-file fixture. Security audit: no findings
  (all new chrome renders literals only). Cold-reviewed ×3.
- Housekeeping the same night: `provider-policy.ts` Anthropic citations
  corrected (#53, comment-only); site rotation runbook truth-synced (Paddle key
  needs Subscriptions: Write); every stale branch deleted — only `main`/`next`
  remain; **v0.4.0 released** (12 PRs since 0.3.7; flow-b, verified).

## Phase LD — Live Document View (opened + ✅ COMPLETE 2026-08-19; Kyle-directed)

**Product call.** Mirafold's agent response becomes a live technical document:
Markdown, registry renders, and artifacts compose in one responsive visual
rhythm while they are still streaming. The daring direction is the default;
there is **no classic-transcript toggle, fallback view, or second rendering
path**. The complete approved specification is
**`docs/LIVE-DOCUMENT-VIEW.md`** and is normative for this phase.

**Current seam (verified 2026-08-19).** `createTranscriptProjection()` owns
wire-to-view chronology and exposes stable `TranscriptSnapshot.rows`;
`RenderZone` owns DOM presentation, pin state, and mediated actions. LD derives
ephemeral display groups from those projected visible rows. It does not rescan
wire messages, persist nested responses, or move transcript meaning back into
the renderer. Assistant text/render/artifact rows are document-eligible; user
and bang rows are hard response boundaries; thinking, tools/folds, notices,
pickers, and subagent decks are soft interruptions that remain top-level shell
or provider-faithful UI. Visual unity does not require absorbing them into
agent prose.

**Behavior boundary.** No intended change to protocol, content semantics,
actions, replay, pin identity, registry schemas, production adapters, or shell
capabilities. Presentation and layout change intentionally. Stable React keys
alone are insufficient: later streaming may not change an already-mounted
painting's ancestry. The visual treatment comes from measure, typography,
rhythm, and alignment; prose is transparent by default, not one bordered card
per streaming chunk. Rich content gets a wider lane than prose. There is no new
dependency.

This is an oversized feature: the Phase spans four passes, and each Step below
is one complete single-pass `$next` chunk.

- [x] **Step LD.1 — Structural composition, visually neutral** — complete
  2026-08-19 on `feature/live-document-view`. Pure projected-row grouping,
  stable document ancestry, the transparent wrapper, deterministic streaming
  fixture, and direct DOM-identity proof are in place. No protocol or registry
  source changed; all four existing visual baselines are unchanged. Verified:
  Tier 1 **865/865**, typecheck, build, Tier 2 **152/152**, Tier 3 **105/105**,
  browser matrix **3/3**, visual suite **4/4**, and `git diff --check`. Full
  original Step body → **PLAN-ARCHIVE.md, “Moved 2026-08-19 (Phase LD —
  completed Step LD.1 body).”**

- [x] **Step LD.2 — Opinionated document treatment** — complete 2026-08-19
  on `feature/live-document-view`. Kyle approved the complete-screen result:
  a left-anchored 1160px rich lane, 76ch transparent prose lane, restrained
  technical-document typography, and a chevron-only user command strip whose
  neutral top/bottom outline fades toward the right. There is no `YOU` label,
  chat bubble, outer response card, theme fork, or second rendering path.
  Verified: Tier 1 **866/866**, typecheck, build, Tier 2 **152/152**, Tier 3
  **106/106**, browser matrix **3/3**, visual suite **6/6**, and
  `git diff --check`. Full original Step body → **PLAN-ARCHIVE.md, “Moved
  2026-08-19 (Phase LD — completed Step LD.2 body).”**

- [x] **Step LD.3 — Workspace and phone responsiveness** — complete
  2026-08-19 on `feature/live-document-view`. Existing `min-width: 0` and
  fluid-center contracts already handled center-only, Explorer, file view,
  pin dock, both sides, 980px three-pane, and 390px phone geometry without a
  container query. Complete-screen review found one real usability gap:
  contained charts scaled their 640-unit SVG until labels became unreadable.
  Charts now keep a 600px readable canvas and own keyboard-reachable local
  horizontal overflow across Chromium, Firefox, and WebKit.
  Deterministic browser coverage proves table/code/diff/chart/artifact
  containment, panel width restoration, manual scroll preservation,
  streaming tail-follow, phone full-width layout, shell/touch continuity, and
  response DOM identity through the full-screen phone Explorer. No protocol,
  registry schema, production adapter, dependency, alternate renderer, or
  phone breakpoint changed. Verified: Tier 1 **866/866**, typecheck, build,
  Tier 2 **152/152**, Tier 3 **108/108**, browser matrix **3/3**, visual suite
  **6/6**, and `git diff --check`. One earlier final-state Tier 3 attempt was
  **107/108** when the existing CR.2 phone test timed out waiting for a file
  view; it then passed **3/3** focused with no changes and the unchanged full
  rerun passed **108/108**. Full
  original Step body → **PLAN-ARCHIVE.md, “Moved 2026-08-19 (Phase LD —
  completed Step LD.3 body).”**

- [x] **Step LD.4 — Restraint and regression closure** — complete 2026-08-19
  on `feature/live-document-view`. Complete-screen dark/light review and a new
  deterministic giant, heading-free, text-only turn found no decoration or
  excess spacing worth removing from Kyle's approved treatment. Direct browser
  proof now covers render/artifact immediacy, long URL/filename/code
  containment, reduced motion, selection and prompt focus, capped
  announcements, unchanged DOM/geometry through all seven themes, and axe.
  Existing full-suite cases cover render/tool-heavy turns, pin/unpin,
  update-in-place, replay, errors, notices, pickers, subagents, keyboard/tail
  scrolling, and phone. No protocol, registry schema, production adapter,
  dependency, classic toggle, or second renderer changed. Verified: Tier 1
  **867/867**, typecheck, build, Tier 2 **152/152**, Tier 3 **109/109**, browser
  matrix **3/3**, visual suite **6/6**, and `git diff --check`; the two UI
  constituents remain the literal local gate instead of the known combined
  wrapper. Full original Step body → **PLAN-ARCHIVE.md, “Moved 2026-08-19
  (Phase LD — completed Step LD.4 body).”**

## Phase IH — Input history navigation (complete 2026-08-20)

- [x] **IH.1–IH.3 (submitted-input navigation, 2026-08-20) and IH.F (the
  load-sensitive Tier-3 focus-premise flake, 2026-08-31)** — complete on
  `feature/prompt-navigation`; chronology in `input-navigation.ts`, DOM
  mechanics in `use-input-navigation.ts`, both surfaces in
  `components/InputNavigation.tsx`. Recorded debt kept from the record: the
  CR.2 phone file-review timeout is active recurrent Changes-suite debt
  (full-suite-only, never reproduced focused). Full bodies, verification
  counts, the JSON-RPC stdin `EPIPE` diagnosis, and the test-audit mutation
  record → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Three phases from Kyle's 2026-08-25 usage notes (Kyle-directed; each opens ONLY on his express request naming it)

Kyle used Mirafold for a day and brought back nine findings. Investigated
2026-08-25 (three code sweeps, findings recorded per phase below); every
decision was settled with him the same day. Recommended order: **CX → TR →
CA** (smallest first; CX's paragraph also stops an agent misattributing
Codex's sandbox to "a Mirafold session policy"). Each phase is one branch
off fresh `next`, one PR, merged before the next is cut.

## Phase CX — Agent context + the silent bang (opened + ✅ COMPLETE 2026-08-25; Kyle-directed; PR `feature/agent-context-silent-bang` → `next`)

- [x] **CX.1 (tell the agent where it is) and CX.2 (`!!` runs a command with
  no agent turn)** — done 2026-08-25. Standing decisions (Kyle, 2026-08-25):
  `!` stays exactly as it is (fidelity); `!!` is the same PTY path, broadcast
  and replay, `cd` persistence, jail and 400 ms throttle, and **the agent
  never sees it — not even as later context.** The where-you-are paragraph
  is ~40 words in `RENDER_GUIDANCE`, nothing about the surfaces. Full step
  bodies → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase TR — Transcript readability (opened + ✅ COMPLETE 2026-08-25; Kyle-directed; PR `feature/transcript-readability` → `next`)

- [x] **TR.1–TR.4** — done 2026-08-25: the live fold (TR.1 — its
  short-narration absorption and "working · N actions" label were
  **superseded by Phase TF on 2026-09-15**: prose is never folded now, and
  only engine-classified routine reads/listings/searches group); the
  jump-to-latest `↓` pill (Kyle: small, round, no count, bottom-right on
  desktop / bottom-center on the phone, visible only while detached from
  the tail, deliberately outside the scroll flow); prose code fences get
  `render_code`'s header strip (Kyle's "option 2"; a fence is never a
  painting); no folder glyph on directory rows (the chevron is the folder,
  a spacer keeps names aligned). Full findings and step bodies →
  PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase CA — Codex on app-server: terminal-equal permissions (opened + ✅ COMPLETE 2026-08-25; Kyle-directed; PR `feature/codex-app-server` → `next`; hosted acceptance is Kyle-run)

- [x] **CA.1–CA.4** — done 2026-08-25: `@openai/codex-sdk` REMOVED; Codex
  is driven over its own `app-server` JSON-RPC (`codex-app-server.ts`), so
  sandbox escalations reach the permission bar as `permission_request`
  (fail-closed decline on timeout/close/dead process). Standing rules kept
  from the record: headless Codex writes `trust_level` for the cwd into
  `~/.codex/config.toml`, so the first turn in an unrecorded folder asks
  before anything spawns (`workspace-trust.ts`, the Gemini mechanism); a
  command that RAN (has an exit code) is non-error and foldable, exit code
  annotated — only a no-exit-code failure or a decline is an error.
  **Left for Kyle:** a hosted session doing real sandboxed work (commit, a
  network call) to confirm the approve/deny prompts feel like Codex in the
  terminal — not automatable (Tier-4 forbids metered models). Spike
  findings: `server/adapters/codex/codex.spike.md`. Full step bodies →
  PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase PN — Panes (file views beside the transcript)

**ON HOLD — do not build file panes for now (Kyle, 2026-08-25).** This phase
is NOT a `/next` candidate: skip PN.2 and PN.3 when picking the next step, and
do not continue or merge `feature/file-panes` (that branch was started by
mistake). Phase TP below depends on this pane frame, so it is on hold too.
The phase stays written down only so the design is not lost; Kyle lifts the
hold explicitly when he wants it.

**Why.** Kyle (2026-07-26): open a file and see it in its own pane. Also the
structural prerequisite for TP — pane content must be a self-contained
component from day one so a terminal can slot into the same frame later.
Scope is deliberately modest: **one pane region beside the transcript on
desktop, tabs within it** — NOT a VS Code-style divisible split grid (can
grow later without rework if PN.1's seam is respected). Phone keeps the
existing drill-in unchanged — no panes at phone widths.

**Current seam:** CR.1 extracted the independent read/diff request lifecycle
and CR.2 proved it in both Files and Changes. PN.2 can therefore start at the
pane frame itself; multiple simultaneous panes still mean one controller
instance per viewer.

- [x] **Step PN.1 — FileView extraction (behavior-preserving)** — completed by
  CR.1 on 2026-08-11. `use-file-view.ts` owns independent selection,
  read/diff correlation, loading/stale state, and reset lifecycle; Files and
  Changes are its first two hosts. Full record → **PLAN-ARCHIVE.md, “Moved
  2026-08-11 (Changes review foundation — CR.1).”**

- [ ] **Step PN.2 — the pane frame**
  - Goal: "open in pane" from the explorer puts the file in a tabbed pane
    beside the transcript; open/close/switch/focus all keyboard-clean.
  - Build: a desktop pane region (claims the split-pane layout slot Phase E's
    charter reserved); explorer rows gain open-in-pane (default click
    behavior decided here — Kyle's call at build time); tabs with close;
    focus management per Phase A discipline (focus moves into the pane on
    open, returns sensibly on close; axe-clean).
  - Done when: in headless Chrome, opening two files yields two tabs; tab
    switch, close, and keyboard traversal all pass; phone width shows no
    pane affordance and drill-in is untouched.

- [ ] **Step PN.3 — live panes**
  - Goal: open file views stay honest under disk change — the read-only
    payoff (nothing to conflict, always safe to reload).
  - Build: on `fs_changed`, open views refetch — using the paths hint to
    skip irrelevant bells when present, refetching all open views when
    absent; diff views refetch both sides; scroll position preserved on
    identical-prefix content (best effort).
  - Done when: e2e — with a file open in a pane, the harness rewrites it on
    disk; the pane shows the new content within ~1 s, no clicks; an
    unrelated file's change (hint present) causes no refetch of that pane.

## Phase TP — Terminal pane (vim on the desktop; promoted from POST-RELEASE.md)

**ON HOLD with Phase PN (Kyle, 2026-08-25)** — TP slots into PN's pane
frame, so it is not a `/next` candidate until the PN hold is lifted.

The POST-RELEASE "Embedded terminal pane" intake entry (2026-07-22),
promoted 2026-07-26. Its settled scope carries over verbatim: a real
terminal box inside the session (tmux-style pane via PN's frame, not a
window) where curses programs run, so `!vim`/`!top` just works instead of
garbling through the ANSI-stripped Tier-1 stream; **viewport-local, not
session-shared** (the keystroke stream ties to the one viewport that opened
it — never fanned out, never in the replay ring; the first stream that opts
out of broadcast/replay, so it's designed deliberately); the *work* stays
session-bound (same cwd/files; the agent is handed the resulting **diff** on
exit, never keystrokes); auto-open on alternate-screen entry (`\x1b[?1049h`),
collapse on exit. The PTY substrate already exists (`server/pty/pty.ts`,
`xterm-256color`, stdin flows); the deltas are a raw un-stripped output path
beside `cleanPtyOutput`, `resize` on `BangProc`, additive wire messages
(raw bytes base64; resize; keystrokes), and an xterm.js pane.

**LOCKED harder than the intake entry (Kyle, 2026-07-26): LOCAL viewports
only, enforced in the daemon, fail-closed.** Not merely "the phone doesn't
show the button": the daemon **refuses terminal messages on any
relay-attached viewport** — same shape as the no-subscription-over-relay
absolute bound. This kills both remote-shell exposure and relay keystroke
latency by construction. Corollary security work is TP.1 and comes FIRST.

**New dependency at this phase:** xterm.js (the standard browser terminal
emulator — deep-spec surface, clear take-the-dependency verdict). Cost:
a few hundred KB of bundle, loaded only on desktop viewports (lazy-load with
the pane). `node-pty` is already a dependency — no new native code.

**Shared decision with Phase KB (standing note carried from the intake):**
once keystrokes can reach the prompt, an app shortcut, or the vim pane, the
modal key-routing (which context owns a key) is settled once, by whichever
of KB/TP ships first, and reused by the other.

*(Steps below are coarser than house standard — TP is furthest out; split
each into prompt-sized pieces when the phase actually opens.)*

- [ ] **Step TP.1 — the local-only gate + socket-auth verification**
  - Goal: the security substrate before any PTY byte flows: terminal
    messages hard-refused for relay viewports, and the local WebSocket's
    protection against drive-by browser connections re-verified (any webpage
    can open a WebSocket to localhost — the socket's origin/auth check is
    the only wall, and it must gate the connection BEFORE a terminal can
    exist).
  - Done when: hostile-client Tier-2 tests prove a relay-attached viewport's
    terminal messages are refused with a typed close/error, and a
    wrong-origin local dial can never reach a terminal path.
- [ ] **Step TP.2 — raw PTY path + wire messages** (base64 raw output beside
  `cleanPtyOutput`, `resize`, keystroke routing — add, never reshape).
- [ ] **Step TP.3 — the xterm.js pane in PN's frame** (auto-open on
  alternate-screen, collapse on exit, focus/modal routing per the KB-shared
  decision).
- [ ] **Step TP.4 — vim acceptance, end-to-end** — e2e: open vim in the
  pane, edit, `:wq`; W's bell fires; the tree and any open pane view update
  with no clicks; `top` renders and exits clean; a phone viewport never
  sees the affordance and a relay viewport's attempt is refused (TP.1 pin
  re-run in the full flow).

---

## Phase SG — The Mirafold signature, shell side (opened 2026-07-27; adopts what the consumer app defines)

Origin: an outside design critique (2026-07-27) Kyle brought in and agreed
with in substance — the current visual language is competent and clean but
not distinctive: crop the logo from a screenshot and nothing says Mirafold.
The fix is a **signature** — a small rule set for how Mirafold-authored UI
looks and assembles (motion grammar, geometry, construction). The consumer
app is the surface where it matters most (consumers judge on feel; shared
screenshots are that product's growth loop), so the signature is DEFINED
there — a design sitting with Kyle producing a written spec, `SIGNATURE.md`
(`../mirafold-chat/PLAN.md` Phase 6) — and ADOPTED here afterward. This
phase is that adoption. It gates nothing in Phase R and no launch step.

*Amendment (2026-07-27, later the same day): a second, independent review —
a true target consumer shown dev-product screenshots — judged the
cross-product identity ALREADY coherent and retracted the "lacks identity"
concern. This phase's role is unchanged (adopt the motion grammar at quiet
amplitude once the spec exists), but its urgency is lower than the origin
paragraph implies: the surviving critique is that the CONSUMER demos should
sell the transformation rather than the result, which lands in the consumer
repo and in demo/video selection, not here.*

Two bounds, both structural:

- **Mirafold-authored surfaces ONLY.** The signature applies to the
  registry components the render tools paint and to shell-owned chrome
  where Mirafold itself speaks. The terminal-parity surfaces are EXEMPT on
  principle: the faithful-skin rule (a core requirement) makes matching the
  real agent the spec there, and no brand language may compete with it.
- **Quiet amplitude here.** The spec carries an intensity dial: the
  consumer app runs it full; this repo runs the same grammar at the quiet
  setting — developers in a work loop read added motion as added latency.
  Same identity, lower volume.

What the signature is NOT: not a theme change (all seven themes and every
locked theme decision stand untouched — the signature is motion + geometry +
construction, orthogonal to palette), not new chrome, and never a
`prefers-reduced-motion` violation.

Consistency mechanism: the renderer here and the consumer app's renderer
are deliberate copies, not a shared package (that repo's copied-not-shared
rule, which stands). Consistency rides the SPEC — `SIGNATURE.md` is
authored in the consumer repo and a dated copy is hand-kept here, the same
convention as the relay contract mirror — and a signature change touches
both repos in the same sitting.

- [ ] **Step SG.1 — Adopt the spec** *(blocked until the consumer app's
  signature sitting produces it)*: bring the dated `SIGNATURE.md` copy in;
  apply the grammar to the registry components' entrances/assembly and
  construction at the spec's quiet-amplitude setting.
- [ ] **Step SG.2 — Verify nothing else moved:** terminal-parity surfaces
  provably untouched (existing fidelity e2e re-run), the reduced-motion
  kill still total, all seven themes unaffected, full Tier-1/2/3 green.
- Done when: a generated component here and the same component in the
  consumer app read as one family at a glance, the parity surfaces are
  demonstrably unchanged, and Kyle has looked at both and said so.

---

## Phase PF — Performance pass (opened + ✅ COMPLETE 2026-07-27)

One sitting, on `main` (commit `9626219`), from a streaming-hot-path map of
the whole daemon→browser pipeline. All Tier-1 + Tier-2 green (435 + 132),
typecheck clean; key guards mutation-tested (coalescer flush and
concatenation each broken → exact pinning tests failed → restored).

- [x] **PF.1–PF.3** — server-side delta coalescing (`DELTA_COALESCE_MS`
  33 ms, `0` = passthrough; wire untouched); client render batching +
  memoization; onboarding poll TTLs (`MIRAFOLD_LOCAL_PROBE_TTL_MS`).
  Bodies → PLAN-ARCHIVE.md, "Moved 2026-08-17 (prune — completed step bodies)." Standing choices: `Artifact` deliberately NOT
  memoized (per-render closure props touch the sandbox bridge);
  `bang_output` deliberately NOT coalesced (own id + wire-budget logic);
  eyes-open tradeoff — a just-started local model server takes up to ~8 s
  to appear in onboarding (was ~3 s).
- Deferred, not forgotten (contract-sensitive, own sitting, both suites):
  `permessage-deflate` on the sockets, slow-viewport backpressure
  (`bufferedAmount` is checked nowhere), and batching the attach-replay's
  per-message sealing on the relay path.

## Guidance tuning — the prose exit ramp (✅ 2026-07-27)

One `RENDER_GUIDANCE` bullet (`server/render-tools.ts`, `9330ded`):
markdown is connective tissue — find and render the answer's structured
core. Measured 0/2 → 2/3 renders on the recipe probe with no
over-rendering; ported to mirafold-chat the same day. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

## Closed from the 2026-07-27 security audit (three repos, checked against
## a "pre-launch checklist" post Kyle brought in)

**Shipped that day** (each landed with a break-the-guard-watch-it-fail
test): relay `new URL` crash guard · daemon exact-origin WebSocket check ·
credential scrubber on both log sinks · site cross-site guard, `no-store`
and `HEAD /api/health` · daemon `connect-src` narrowed · malformed
`MIRAFOLD_RELAY_URL` refused at boot. Deploy state 2026-07-28: the relay
guards went LIVE (Fly v9, verified against the live host); site fixes ship
on push; daemon fixes ride the next package release. **Standing gotcha:
the relay does NOT auto-deploy — `deploy.yml` is `workflow_dispatch`
only, so relay code sitting on `main` is not live until someone
dispatches it.** Full record → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

### ✅ RESOLVED 2026-07-28 — the `relay.e2e.ts` test 3 flake

A hardcoded frame-count threshold was load-sensitive under delta
coalescing (more merging under load → fewer frames → spurious fail);
replaced with growth-during-the-turn — ≥2 frames across the tap, which
coalescing can never merge away. Deterministic under single-core CPU
pinning; mutation-tested. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

### ✅ REDONE 2026-07-28 — per-session prompt gate, keyed on the turn grammar

All three model-driving paths enter one seam, `registry.dispatchPrompt`;
the gate clears on the same terminal events that flip status idle — no
timer. One mid-turn queued follow-up is allowed (terminal parity; the
agents queue typed-mid-turn input); anything past it is refused to the
offending viewport only, never broadcast. Pinned + mutation-tested in
`hostile-client.itest.ts`. History incl. the reverted first attempt →
PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

### ✅ The three ranked items — ALL RESOLVED 2026-07-28

Relay caps lowered to launch scale + send-side backpressure
(`RELAY_MAX_BUFFERED_BYTES`) + a byte-rate cap, pinned + mutation-tested
and deployed as Fly v10 the same day; the pairing id's exposure measured
honestly (a rendezvous id, not a bearer secret — decrypts nothing, and no
proxy logging on the happy path, verified live against Fly); stale
`mirafold-relay/dist/` deleted with a `prestart` build so a local run
can't execute months-old code. Full record → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."
The pairing-id standing policy survives here verbatim:

   **Standing policy (Kyle, 2026-07-28): opportunistic, never dedicated.**
   A from-scratch design would carry the id in `Sec-WebSocket-Protocol`
   (the one header-like channel a browser WebSocket can set — custom
   headers aren't available to page JS), and at design time that costs
   nothing. As a retrofit it buys nothing until the tail of old daemons
   and cached phone bundles dies off — the relay must keep accepting
   URL-borne ids through the whole transition window — so it must never
   be scheduled on its own. **Do it as a passenger on the next breaking
   change to the daemon↔relay dial-in contract** (a protocol version
   bump, compression negotiation, whatever breaks it first): fold the
   id-to-subprotocol move in and retire the URL form with that same
   compat window. Three things reopen it as urgent on its own: (1)
   evidence of ids reaching logs on the happy path — a platform change,
   or any hosting migration (the "error-lines-only" verdict is
   Fly-specific; re-measure on a new host); (2) pairing ids ever becoming
   longer-lived or reusable than per-launch; (3) slot-squatting observed
   as a real abuse pattern rather than a theoretical one. The deeper
   posture stands regardless: the system's robustness is that id
   exposure is harmless by construction (E2E keys derive from the code
   the relay never sees; ids die on daemon restart) — hiding the id
   better is defense-in-depth on a denial-only vector.

### ✅ 2026-07-28 — the refusal reason is VISIBLE on the phone (Kyle's call)

A relay refusal's why reached the phone only as a hover tooltip;
`.sb-conn-note` is now a visible warn-colored line beside the dot, shown
only when down WITH a known reason. E2e-pinned, mutation-tested, live on
the remote path same day. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

### ✅ 2026-07-28 — permission answers sync across viewports (Kyle's phone bug)

Nothing on the wire announced a permission's resolution, so a second
device kept showing a stale bar (and taps on it were silent no-ops). Fix:
additive **`permission_resolved { id, allow }`** broadcast from every
resolution path — adapters that emit `permission_request` MUST emit it
(protocol.ts) — with the registry holding `permission` status until
nothing is pending. Pinned in all three tiers, mutation-tested; replay
carries request→resolved so a reload can't repaint a stale bar. Full
diagnosis → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

## Closed from the 2026-08-26 security audit (the `main…next` delta, 58 commits)

Audited on the `polish` working tree, each fix with a break-the-guard
test, cold-reviewed in two batches; nothing deferred. Closed: a checkout's
`.env` could disable/pin the auth token; evicted/ended sessions kept a live
handle and `!`/`bang_input`/allowing `permission_response` lacked the
relay gate; Gemini project writes without `O_NOFOLLOW`; the registry
admitted what the checkpoint decoder would refuse (`admitForCheckpoint`,
`RENDER_ID_GRAMMAR`); plus pinned hardening (`describePermissionProfile`,
`MAX_NEXT_SEQ`, frozen `IDLE_STATE`, `PermissionLedger` settles once,
`permission_request` capped never scrubbed). Full record →
PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Closed from the 2026-08-26 whole-project security audit

Six reviewers over the full tree, every finding proven by probe, fixed in
three cold-reviewed batches. Exploitable-now, closed: every engine asks
"trust this folder?" before its first spawn; a checkout's `.env` configures
the agent, never the daemon; the repo-program guard's three bypasses
(`git-trust.itest.ts`); an artifact can no longer seize keyboard focus.
Ship-time and hardening items (random owner-only upload root,
`DAEMON_ONLY_ENV`, signed-tag verification in the release workflow,
app.mirafold.com CSP, 0600/0700 logs, O_NOFOLLOW reads, …) are pinned.
**Still left for Kyle (GitHub settings, not code):** add a tag ruleset for
`v*` requiring signed tags, and drop the admin "always" bypass on `main`
(or require a PR) — see the Pro launch-readiness note below. Full record →
PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Pro launch-readiness security audit (opened 2026-09-01)

Whole-repository pass on `audit/pro-launch-readiness`; five repo-local
findings closed (symlink-following pre-trust config read; directory work
capped only after allocation; unbounded agent transport framing; unlimited
billing response bodies; npm release authorization with no external trust
anchor — the repository now has a verified `npm-publish` environment,
`kserrec` as required reviewer, `v*` tags only, and npm's trusted-publisher
record names it with token publishing disabled). Two cold reviews plus a
release-boundary review, all findings corrected. **Open:** the 2026-08-26
signed-tag-ruleset follow-up remains incomplete and would not alone bind
npm OIDC to the repository's allowed signing key.

- [x] **PLR.REL — published v0.8.3 (2026-09-02)** through PR #95 → `next`,
  snapshot PR #96, release PR #97 (`db4520e`), Fleet tooltip fix via #98;
  folder-list pagination became follow-up #99 (closed by OIC.3). Full
  record → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Test-audit pass (2026-08-26) — the whole suite

110 product mutations, 104 caught; worthless/wrong/fragile/weak tests
repaired and re-falsified; proven gaps added (`security/bind.itest.ts`,
`auth.itest.ts`, `log.test.ts`, `Md.test.ts`). Same-day follow-up: real-clock
coalescing → `t.mock.timers`; `app.e2e.ts` runs state-dependent tests in
`withFreshMockSession` (two shapes, documented at the top of the file);
the `diff-panel.e2e.ts:751` phone flake was characterized, NOT reproduced —
the wait now dumps evidence to `MIRAFOLD_FLAKE_DUMP_DIR ?? os.tmpdir()`;
`PermissionBar.test.ts` / `PinDock.test.ts` wiring tests added. Standing
rules kept: **"Never delete a regression fixture"** — the `registry.test.ts`
re-pins were recommended AGAINST and left alone (they carry provenance);
the shared "agent picker → full mock turn" test must leave its session IDLE.
Suite health: Tier-3's `follow-tail` is the remaining known flake spot.
Full record → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase PB — The pair button is always there (Kyle-directed, opened + ✅ COMPLETE 2026-08-26)

Every LOCAL viewport draws `⧉ pair`; without a relay the card states why
(additive hello `relayOff`: `unentitled` | `opt-out` | `malformed-url`), and
an additive local-only `entitlement` read (`valid` | `invalid` |
`unreachable` | `checking`) gates the QR — never a pitch to an opted-out
user, never any of it to a remote viewport.

- [x] **PB.1, PB.2, PB.R** — done 2026-08-26 on `feature/pair-upsell` (PR
  #69); two cold reviews, fourteen findings fixed with a test per class.
  Left as noted: the fake billing server is hand-rolled in four tests; the
  card presents on the entitlement exchange, not the relay dial — a
  paired/refused relay state is a step of its own (**PB.3, Kyle's call**).
  Full bodies → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase CP — In-session cockpit panel (opened + ✅ COMPLETE 2026-08-30; Kyle-directed)

A compact (~222 px) persistent cockpit panel in the session workbench's
left activity rail: session name/id, two-click stop/end, a transcript-tail
disclosure (opt-in bounded plain-text tails on `watch_sessions`), and a
quick prompt; Files/Changes stay mutually exclusive in the same slot.

- [x] **CP.1–CP.3, CP.H, CP.A, CP.T, CP.R** — done 2026-08-30 (PR #77;
  released in v0.7.0). Standing rule kept from CP.A/CP.R: a dormant record
  of an adapter that classifies at engine start holds no CURRENT credential
  verdict — `dormantKindPending(backend)` (adapters/index.ts) feeds the same
  `relayGateRefusal()` the active row and attach path use, one verdict per
  record, never a checkpointed flag; `applyState` adopts every reducer
  field through a `satisfies` key list. Full bodies and evidence →
  PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

## Phase TS — Render tools hidden by tool-search deferral (opened 2026-08-30; Kyle-directed)

**Origin.** Kyle, using Mirafold daily on Codex (ChatGPT login) for a week:
"95% of the time I don't see any cards or nice displays, just text." The
demos paint every turn because they are scripted; real sessions were not.

- [x] **Measured (2026-08-30) + TS.1, TS.2, TS.3, TS.5, TS.6–TS.13** — done
  2026-08-30/31 (released in v0.8.0). Standing verdicts kept from the
  record: the SDK's `alwaysLoad` exempts only Mirafold's `ui` server from
  Claude's tool deferral (the user's other MCP servers keep their terminal
  behavior); Codex reaches deferred MCP tools only inside its `exec`
  runtime, and **instructions — at thread start or per turn — do not move
  the model's mid-session choice to paint** (16-turn replays of Kyle's
  prompts: 3/16, 4/16, 5/16; the per-turn reminder was reverted in
  `86ffb21` — re-run the replay before believing any future change); the
  model paints when advising, not when reporting work. Event fidelity:
  Codex edits as real diffs, never-silent unmapped-kind notices with a
  vendored protocol digest, `text_delta.phase`, the Codex subagent lane,
  image views, streamed command output, compile-time exhaustive Claude
  ledger, OpenCode 1.18.25 `write`/`edit` normalization. Recorded debt:
  the CR.2 phone review e2e is environment-sensitive (fails identically on
  unmodified `next` under the 250 ms `readGate`). Full bodies →
  PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

- [ ] **TS.14 — OpenCode interactive questions and advisory parts** (separate
  protocol work found while correcting TS.13; not part of edit painting).
  The published `question.*` / `question.v2.*` events need a richer answer
  round-trip than the yes/no permission bar. `session.compacted`, the
  `session.status` retry state, and the published `retry` part warrant
  faithful notices; the `compaction` part itself is only OpenCode's synthetic
  user summary prompt and is deliberately ignored. None of the pending
  variants appeared in the 1.18.25 render/bash/write/subagent live capture.
  Event/part kinds remain unmapped-with-this-plan-step so the never-silent
  reporter exposes an arrival; capture each live before choosing wire/UI
  behavior. (`session.status` subtypes need their own guard in this step.)

- [x] **TS.BH, TS.AU, TS.TA** — bughunt (nine classes fixed, none
  deferred), delta security audit (engine strings clamped through
  `inertToken`/`visibleControls`; accepted at the code site: patch labels
  are not length-clamped, a lone surrogate passes through as U+FFFD), and
  test audit (fifteen mutations, three gaps closed) — 2026-08-31. Full
  bodies → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

- [ ] **TS.4 — Honest notice when tools are hidden** (parked idea): when a
  Codex session runs on a provider that defers MCP tools, say so where the
  user reads it instead of silently degrading. Not started.

---

## Phase TP — Tightening pass (2026-09-09; Kyle-directed)

- [x] **TP.1–TP.6** — all six phases of `mirafold-tightening-pass-spec.md`
  done 2026-09-09 on `fix/session-entry-layout` (PR #113, merged into
  `next` at `8831350`; CI repair PR #115); **released as 0.9.1** on Kyle's
  authorization. Open from the record: the iPhone Chrome layout report
  still requires verification on the actual device (see CF.1 follow-up).
  Full bodies → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

---

## Phase MC — Minor dependency cleanups (2026-09-09; Kyle-directed)

- [x] **MC.1–MC.3, MC.V, and the file-links-in-paintings hotfix** — done
  2026-09-09 on `fix/session-entry-layout` (`fd127d6`, `39d342f`,
  `c947269`, `18c95cc`; shipped in 0.9.1). New modules:
  `server/sessions/client-id.ts`, `server/render-guidance.ts`. Full bodies
  → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

---

## Phase CF — Cockpit follow-ups (opened 2026-08-31; Kyle-directed)

Branch `fix/cockpit-follow-ups`, cut from `next` at 2411d35. Five items Kyle
named from daily use, each pinned in Tier 3 and falsified both ways:

- [x] **CF.1 — No flash on a session switch** — the transcript catch-up
  scroll runs in a layout effect (inside the commit, before paint); a
  switched-to session appears already at the tail. `follow-tail.e2e.ts`
  samples the scroller from a MutationObserver across the reload path.
- [ ] **CF.1 follow-up — Session entry and phone layout (2026-09-09).**
  On `fix/session-entry-layout`, the fast trip through history was reproduced
  with replay split across browser frames. The existing layout-effect fix
  still worked per batch, but exposed each partial batch. Local repair adds
  `session_created.replayPending` + `replay_complete` and publishes history
  once; interrupted resumes retain their unpublished prefix, full resets
  discard it, and older daemons keep their existing delivery behavior.
  Verified: 66 targeted unit tests, three browser cases (desktop cockpit,
  phone delayed replay, and encrypted phone pairing with explicit focus),
  typecheck, browser/server builds. Not released; package remains 0.9.0.
  Kyle's separate floating phone status bar occurs on iPhone
  Chrome, keyboard closed, immediately after initial pairing; refresh fixes
  it. Three desktop-WebKit pairing probes (actual encrypted handshake,
  session-fragment navigation, and viewport resizing) kept the bar aligned.
  They do not emulate Chrome's iPhone toolbar. Kyle supplied a screenshot:
  the empty pre-connection screen shows the prompt's focus styling and a
  large gap above Chrome's bottom toolbar. Its geometry is consistent with
  page displacement, but the screenshot cannot establish the browser's
  scroll offset. A regression test proved PromptBox focused the phone input
  before pairing completed without a tap. Removed that automatic phone
  focus (also after incoming turns); desktop autofocus and explicit phone
  taps still pass. Three further WebKit pairing/resize probes kept BODY
  focused and the bar aligned. No phone CSS changed. Confirming that this
  removes the actual iPhone gap remains pending; do not call it verified
  from desktop emulation. Kyle's subsequent `yarn dev` pairing check loaded
  `app.mirafold.com`, so it exercised the published frontend rather than this
  phone change. Kyle elected to include the low-risk focus change in a later
  release with the other fixes and check the actual iPhone then; no preview
  deployment or release is requested now. PR #113's normal Cloudflare check
  automatically created the branch preview at
  `https://fix-session-entry-layout.mirafold-app.pages.dev`; no iPhone check
  has been claimed from that deployment. Diagnostic screenshots live outside the tree in
  `/tmp/mirafold-layout-evidence/`; Kyle's supplied screenshot is
  `/tmp/mirafold-uploads-23823M/bd869fe2/909b67d8-2071-4a59-939f-b8a3cf5aa202.jpeg`.

- [x] **CF.2–CF.5, CF.R, CF.REL (v0.8.0), CF.HF (v0.8.1), CF.HF.REL,
  CF.HF2 (v0.8.2)** — done 2026-08-31 → 2026-09-01. Standing facts kept:
  pins live in `pin-store.ts` (one localStorage key per session);
  Mirafold Desktop's default-deny policy refuses the async clipboard write,
  so `copyText` falls back to selection copy with visible feedback; Codex's
  under-development `apply_patch_streaming_events` override is REMOVED
  (stable completion still carries the structured diff); Gemini's
  `--allowed-mcp-server-names mirafold` flag is REMOVED (it excluded the
  user's own MCP servers); OpenCode rejects startup when its renderer
  fails; the packaged Desktop render-MCP child runs with
  `ELECTRON_RUN_AS_NODE=1`. Full bodies and release evidence →
  PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).”

**Open records (Kyle's calls):**
- **Release-tooling maintenance — addressed on the December 2026 branch:** v0.8.1 release workflow
  #33547726085 passed, but GitHub annotated the pinned
  `actions/upload-artifact` v4 commit because its declared Node 20 runtime is
  deprecated and was forcibly run on Node 24. The same advisory recurred on
  successful v0.9.0 release workflow #34010536859. The December maintenance
  branch updates upload-artifact, download-artifact and cache to verified
  SHA-pinned actions declaring Node 24. Release triggers and permissions are
  unchanged; no release workflow has been run for this branch.
- **Intermittent:** the artifact-pin e2e failed once in eight clean
  full-suite runs (never in isolation; the failing assertion was not
  captured). Same load-sensitive family as IH.F / CR.2; recorded, not
  chased. A deterministic same-task pin+reload probe disproved the
  "passive save lost to navigation" mechanism.
- **Residual leak (bounded):** a session ended while no tab of this
  browser is attached keeps its pin key until that id is next visited
  (the fallback cleanup then drops it). Closing it fully needs a
  fleet-side sweep — "key whose id is absent from the sessions snapshot"
  — on the watcher socket; a separate design step.
- **Mirafold Desktop:** granting `clipboard-sanitized-write` for the
  trusted daemon frame (the way it grants notifications) would let the
  modern API work there directly instead of via the fallback. Its own
  repo, its own permission tests.

## Phase DA — secure Mirafold Pro activation for Desktop (opened 2026-09-04; Kyle-directed)

**Outcome and order.** An installed Linux Desktop user can click the existing
Pair surface, buy Pro or connect an existing Pro key in the system browser,
return automatically to the app, and use the hosted relay after the daemon
restarts—without putting the permanent key in a shell profile or personally
storing it. This Shell phase lands only after the site's private activation
backend is production-ready and before the Desktop feature release. Do not
start Step DA.1 until Site Step DA-S.11 is complete. Nothing in this phase
authorizes public Desktop copy on mirafold.com; that waits for the
installed Linux end-to-end acceptance gate.

This is an oversized feature phase. Every numbered Step is one independently
executable `$next` pass, including tests and its dated plan update. Work in
order and stop after one Step.

**Current `$next`: no remaining Shell Step in Phase DA.** Site Step DA-S.11 and
Shell Steps DA.1–DA.6 are complete. `mirafold@0.9.0` is public from signed tag
`v0.9.0` at `b02f8ff`; automated Desktop intake released Desktop `v0.3.16` at
`2d107f4` with that exact Shell pin. The cross-repository program now resumes
in `mirafold-desktop` at DPC.1 / Desktop Step 13.1. Public Desktop positioning
remains blocked through DPC.12.

### Starting state and implementation boundary (archived)

The 2026-09-04 verified starting state and the approved implementation
boundary with its four dated amendments (DA.2 forwarding components; DA.3
log-scrubber family; DA.4 `relayOff` extension, corrected by DA.4C to one
optional local-only `relayConfigProblem: "invalid-entitlement-token"`
hello field — the `relayOff` three-value wire contract is unchanged) →
PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune — completed bodies).” Standing:
the host field is optional and local-only, not a general
platform-identification mechanism; every agent adapter, project config
format, pairing secret/cryptography, relay protocol/deployment,
session/transcript persistence, ordinary terminal/npm credential
precedence, and unhosted browser behavior stay behaviorally unchanged.

### Locked boundary

Desktop supplies the key over a pipe connected to the daemon's standard input
and adds one fixed, non-secret internal launch flag. Shell reads only when that
exact flag is present, enforces the existing license-key shape plus a tiny byte
ceiling and short startup deadline, requires EOF, and closes the descriptor
before any session or agent can start. The key is held in an explicit in-memory
runtime configuration object; Shell must never write it to `process.env`,
mutate argv with it, serialize it, or expose it through the browser wire.
Terminal/npm launches continue to read the existing environment variable
exactly as before. The hand-issued
`MIRAFOLD_ENTITLEMENT_TOKEN` remains the ops override; in a Desktop-hosted
launch the private pipe key wins over a stale ambient license key, with one
credential-free warning if both exist. The official Desktop removes that
ambient license variable before spawn; Shell's precedence rule is a second wall
for other internal-flag launchers, not permission to rely on an environment
secret.

The same non-secret launch flag may add an optional `host: "desktop"` field to
the local daemon hello. That field changes only trusted-shell wording and gives
the Pro anchor a fixed Desktop marker for Electron main to intercept. It is
additive wire data, contains no platform path or identifier, and never reaches
remote viewports. An ordinary terminal/browser hello remains byte-for-behavior
compatible. No preload, IPC, Node-enabled renderer, custom scheme, account,
device token, relay endpoint, or secret-bearing WireMsg is introduced.

The permanent key is more powerful than the 48-hour relay token because it can
also schedule or undo cancellation under the existing accepted license-as-
identity model. That is why passing only a relay token would be an incomplete
substitute: it would silently remove the existing local subscription-management
surface and require a new refresh service. This phase deliberately reuses the
audited key path instead.

### Steps

- [x] **Step DA.1 — bounded private credential source.** ✅ 2026-09-05 —
  `--mirafold-desktop` reads at most 43 bytes, requires EOF within two seconds,
  closes stdin before boot, and resolves one daemon-only configuration for all
  three consumers. Pipe/ambient and ops precedence, existing relay settings,
  credential-free failures, and local mock turns are proved. Permitted Tier 1
  1,145/1,145; focused built-daemon tests 7/7; typecheck and server build pass.
  Eight dotenv-related tests were excluded under the global opacity rule.
  Full step and evidence → `PLAN-ARCHIVE.md`, “Moved 2026-09-05 — Shell DA.1.”

- [x] **Step DA.2 — make only the trusted local shell host-aware.** ✅
  2026-09-05 — optional local-only `host: "desktop"` reaches the session and
  fleet Pair cards. Desktop activation/renewal and existing-key links use the
  fixed `/activate` URL and system-browser return wording. All 12 terminal card
  arms retain their exact rendered markup; remote views gain no surface.
  Permitted Tier 1 1,177/1,177; built-daemon tests 7/7; focused browser tests 5/5;
  required browser/visual checks 11/11; typecheck and full build pass. Same eight
  dotenv-related exclusions as DA.1. Full step and evidence →
  `PLAN-ARCHIVE.md`, “Moved 2026-09-05 — Shell DA.2.”

- [x] **Step DA.3 — prove the secret boundary through the real daemon and
  relay path.** ✅ 2026-09-05 — real gated Relay, encrypted pairing, local
  subscription actions, every engine/catalog/PTY/MCP child seam, rejected input,
  billing failures, restarts, crash/log/wire/session searches, and five mutation
  checks pass. Fixed proved billing-reflection/log leaks and one proved browser
  test timing race. Permitted Tier 1 1,180; Tier 2 182; Tier 3 140; managed
  browser/visual 11; packaged smoke 9; typecheck, build, notices, and diff check
  pass. Eight Tier-1 and fourteen Tier-2 dotenv-related cases were excluded.
  Full step, exact scope, gate recovery, and artifact evidence →
  `PLAN-ARCHIVE.md`, “Moved 2026-09-05 — Shell DA.3.”

- [x] **Step DA.4 — run the Shell feature-delta correctness hunt.** ✅
  2026-09-05 — all 31 DA.1–DA.3 delta files and 11 adjacent seams were covered.
  Ten proved entitlement correctness defects were repaired serially with
  class-level regressions: expiry validation/watch ownership, invalid-header
  survival, wall-clock and monotonic-clock behavior, irreversible cache
  retirement, reentrant dispatch/timer ownership, failed-refresh expiry, and
  listener-failure isolation. The next cold review proved an eleventh finding,
  so the required DA.4C continuation was inserted before DA.5. Full coverage,
  causes, probes, and review chain → `PLAN-ARCHIVE.md`, “Moved 2026-09-05 —
  Shell DA.4 and DA.4C.”

- [x] **Step DA.4C — close the over-cap invalid-override planning split.** ✅
  2026-09-05 — the planner and token source now share Node's exact request-
  header rule. Invalid overrides keep precedence but cannot advertise or dial
  a gated relay; valid overrides and explicitly ungated tokenless self-hosts
  remain usable. A cold review then proved and the Step repaired one previous-
  client compatibility defect by using an exact, optional local-only
  `relayConfigProblem` field instead of extending the old `relayOff` enum.
  Final fresh review found no confirmed correctness issue. Permitted Tier 1
  1,205/1,205; Tier 2 182/182; Tier 3 140/140; browser/visual 11/11; mutations
  5/5; packaged smoke 9/9; typecheck and build pass. Eight Tier-1 and fourteen
  Tier-2 dotenv-related cases were excluded under the global opacity rule.
  No live service, dependency, commit, publication, or security audit.

- [x] **Step DA.5 — audit and freeze the Shell security boundary.** ✅
  2026-09-05 — ten findings were proved before their edits and repaired at the
  Step's cap: configured-relay disclosure through two persistent log paths;
  unowned WebSocket setup rejection; billing reflection of the permanent key;
  arbitrary subscription claims; vulnerable `qs@6.15.3`; incomplete dotenv
  ignore coverage; permissive `Date.parse` validation; an empty-fragment
  bypass; status validation before key redaction; and a low-entropy false
  positive in the first reflection guard. Each has a class regression. The
  final independent review found no confirmed issue remaining. Final gates:
  focused security surfaces 125/125; permitted Tier 1 1,222/1,222; Tier 2
  183/183; Tier 3 140/140; browser/visual 11/11; mutations 5/5; installed
  package 9/9; typecheck, build, notices, frozen real install, and production
  audit pass. The exact 17-file, 817-line DA.5 patch has SHA-256
  `9e8045d4ff3862e9c23ee2d283f6736c5967547a30cee2ec78144a42dfff057b`.
  The reviewed 20-file `0.8.5` tarball is 1,467,431 bytes with SHA-256
  `43361561d5cc2a8879ce3a8e536fc21735f8cc8c27f63c487bdeca96a15b3ef2`.
  No commit, publication, deployment, Desktop executable change, or live
  service change occurred. Full findings, exclusions, and evidence →
  `PLAN-ARCHIVE.md`, “Moved 2026-09-05 — Shell DA.5 security audit and
  candidate freeze.”

- [x] **Step DA.6 — publish the reviewed Shell before Desktop consumes it.** ✅
  2026-09-05 — the live private activation endpoints were reconfirmed without
  customer data. Final release review repaired one release-typecheck boundary
  and one malformed-override retry/false-Pair path before publication; the
  final cold review found no major issue. Feature PR #109 merged as `2806865`,
  release PR #110 merged as `b02f8ff`, and signed tag `v0.9.0` binds that exact
  `main` tree to the public tarball SHA-256
  `d2c059b09ab344a183a54f6e6a7c0814c2bdb827a6da3fca131322108ff880d7`.
  Protected release workflow #34010536859 passed and published npm provenance.
  The registry serves the same 20 files and 1,467,409 bytes; signature audit,
  SLSA provenance, zero-vulnerability install, cold CLI `0.9.0`, ordinary
  no-internal-flag startup coverage, and packaged browser smoke 9/9 pass.
  Scheduled Desktop intake #34012449184 verified that source, built and attested
  all 17 Linux/Windows release files, and published Desktop `v0.3.16` at
  `2d107f4` with exact Shell `0.9.0`. Fixed-snapshot PR #111 merged `main` back
  into `next` as `0a390ba`. Full review, publication, compatibility, and intake
  evidence → `PLAN-ARCHIVE.md`, “Moved 2026-09-05 — Shell DA.6 protected
  release.”

### Explicitly unchanged and residual

`mirafold-relay` needs no code or deployment for this feature: its offline
Ed25519 gate, origin policy, pair caps, ciphertext forwarding, and E2E-blind
logging remain exactly as deployed. The website's existing terminal key flow
continues. Same-user malware, root/administrator access, a compromised Shell or
Desktop distribution, and a compromised billing origin can still obtain a key;
no client-side design can honestly defeat those authorities. The reasonable
walls here are absence from ambient process metadata, descriptor closure,
agent-child stripping, renderer isolation, bounded inputs, and no secret on the
wire.

## Stretch goals (unscheduled — polish, no milestone gates on these)

Pick one up only when the phases above are quiet.

**Chart-vocabulary investigation (2026-07-10).** A session prompt asked for a
pie chart; the registry `chart` only knows `line | bar`, so the agent fell
back to a sandboxed artifact — correct behavior, but heavier (iframe), outside
the theme tokens, and outside the registry's palette/interaction rules. Survey
of the remaining gaps, ranked by how likely a coding-agent session is to hit
them:

| data shape the agent can't express | today | fill |
| --- | --- | --- |
| part-of-whole (language mix, pass/fail split) | artifact fallback | `kind: "pie"` → S.1 |
| composition over an axis (tokens by model per day) | grouped bars only | `stacked?: boolean` on bar → S.2 |
| long category labels (file paths, test names) | 12-char x-label truncation | `horizontal?: boolean` bars → S.2 |
| distribution (latency histogram) | agent must think to pre-bin | no new kind — teach pre-binning in the bar `.describe()` → S.2 |
| single KPI (coverage %, p95, session cost) | prose in a `card` | new `stat` registry component → S.3 |
| paired numerics / correlation (scatter) | none | defer: needs a numeric-x data shape, rare in-domain — revisit on demand |
| matrix shading (heatmap) | plain `table` | defer with scatter |

Wire-contract check (all additive, nothing reshapes): new *optional props*
(`stacked`, `horizontal`) strip silently on older clients — the R.4h tolerant
schemas' ideal degradation; a new *`kind` enum value* fails an old client's
parse into the Step 1.4 raw-props fallback — legible, and the designed path.

- [x] **Step S.1 — `chart` kind: pie (donut)** ✅ 2026-07-27 —
  size-ordered slices, past 6 the tail folds into ONE "other", donut total
  + per-slice direct labels; the one-series rule enforced in the renderer
  → raw-props fallback. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Step S.2 — chart ergonomics: `stacked`, `horizontal`, histogram
  hint** ✅ 2026-07-27 — bar-only, quiet no-ops elsewhere, composable;
  old-client degradation pinned by a rebuilt "yesterday" tolerant schema.
  → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Security audit of the 2026-07-27 component work** ✅ same day —
  session replay buffer capped by BYTES (`SESSION_BUFFER_MAX_BYTES`,
  32 MB) beside the count cap; workspace dir a REQUIRED argument on the
  render seam (it jails the image read); `mermaid` moved to
  devDependencies (inlined at build — the zero-passengers rule applied).
  All pinned + mutation-tested; everything else probed clean. →
  PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Workflow-gap batch (Kyle-directed 2026-07-27): `console`,
  `image`, `diagram`** ✅ — each through the full seam: ANSI-parsed
  console output; daemon-inlined images (jailed, raster-only, 2 MB cap, NO
  svg); mermaid in the ARTIFACT-grade sandbox, postMessage-only.
  **Deliberately NOT built: structured input beyond `question`** —
  free-text input inside agent-authored UI collides with the trusted-shell
  rule that input surfaces are shell-owned; it needs a design conversation
  with Kyle first, never a batch add. → PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

- [x] **Step S.3 — `stat` registry component (KPI tile)** ✅ 2026-07-27 —
  plus `code` (display-only, copy button, clamped highlight ranges on the
  pinned-dark code surface) and `status-list` (verdict pills, glyph↔enum
  Tier-1-pinned) the same sitting, same seam, display-only. →
  PLAN-ARCHIVE.md, "Moved 2026-08-12 (prune — completed bodies)."

---

## Phase PSC — Provider subscription copy (✅ COMPLETE 2026-09-09; Kyle-directed)

- [x] **PSC.1–PSC.3:** removed ChatGPT subscription warnings from setup,
  credential selection, and OpenCode notices; documented Gemini's supported
  integration mechanisms and retired personal access in
  `docs/provider-subscriptions.md`. Anthropic, Zen, auth, and paid-relay
  enforcement retain their prior behavior. Typecheck, builds, 1,201
  dotenv-safe unit tests, seven focused Chrome checks, three managed-browser
  interactions, and eight visual checks pass (picker baseline updated).
  [PR #118](https://github.com/mirafold/mirafold/pull/118) targets `next`;
  GitHub CI/review pending; unmerged. → PLAN-ARCHIVE.md.

---

## Phase GSI — Native Gemini CLI sign-in (MERGED 2026-09-14; Kyle-directed 2026-09-09)

Kyle approved adding the actual sign-in option and its account-availability
copy on PR #118. This continues the provider work on the existing branch.

- [x] **GSI.1–GSI.2:** native sign-in detection, credential selection/restore,
  per-child auth for prompts and ACP catalogs, non-interactive auth failure,
  approved picker copy, and current research are implemented. The CLI owns
  its tokens; API fallback requires an explicit choice. → PLAN-ARCHIVE.md.

- [x] **GSI.3 — Verify and review.** Done 2026-09-14: dotenv-safe local
  verification, Kyle's own setup-template edit committed as `4f48a6b`
  without inspection, two Codex runtime findings fixed (a 4,000-byte stderr
  tail through ACP auth exit; availability guidance in the existing
  `detail` fields for older clients), all checks and review green on
  `3b42f37`, six threads resolved; PR #118 merged into `next` as `91d2391`
  on Kyle's approval. Full record → PLAN-ARCHIVE.md, “Moved 2026-09-15
  (prune — completed bodies).”

---

## Phase OIC — Open-item closeout (Kyle-directed 2026-09-14)

Scope was only PR #118, PR #116, and issue #99; no release belonged to it.

- [x] **OIC.1** — PR #118 (Gemini sign-in) merged into `next` as `91d2391`
  (2026-09-14).
- [x] **OIC.2** — PR #116 retargeted to `next`, `hono` 4.13.0 → 4.13.7 lock
  update only, merged as `35597ef` (2026-09-14).
- [x] **OIC.3** — issue #99: opaque stateful continuation for
  `fs_listdir`/`fs_dir` behind one **Load more** row (single-use tokens, ≤32
  active listings per connection, two-minute expiry, deleted-record checks
  share the 10,000-operation raw-page budget). PR #119 merged as `d3ec718`,
  issue #99 closed (2026-09-14; recorded 2026-09-15 after the entry was
  found stale). Phase OIC complete. Full record → PLAN-ARCHIVE.md, “Moved
  2026-09-15 (prune — completed bodies).”

---

## Phase TF — Transcript fidelity and readability (opened 2026-09-15; Kyle-directed: "Let's do this" on `mirafold-transcript-fidelity-spec.md`; branch `feature/transcript-fidelity` → `next`)

The spec (prepared 2026-09-15, kept outside the repo in Kyle's Downloads) is
the contract: R1–R8, phases TF0–TF6. This section records progress, evidence,
decisions, and limits. Delivery boundary: a verified local candidate on one
feature branch; push and PR only on Kyle's explicit ask (his git rule);
never a merge, tag, version bump, or release.

### TF0 — Executable baseline (✅ 2026-09-15)

- **TF0.1 authority + source.** Base `next` = `d3ec718` (== `origin/next`;
  `main` = `f1e1fdb`); working tree clean except the untracked, unrelated
  `decks/` folder (left alone). No open PRs; no branch in review; latest
  release v0.9.1. OIC.3 above is merged as PR #119 but still unchecked in
  its own section — noted, deliberately not folded into this feature.
- **TF0.2 toolchain.** Node v22.23.1, yarn 1.22.22, playwright-core 1.61.1,
  `/usr/bin/google-chrome` 152, managed chromium/firefox/webkit present.
  `rg` is not installed, so the unit gate runs through a Node file walk with
  the spec's five dotenv-fixture exclusions (`server/project-env.test.ts`,
  `server/project-env-safety.test.ts`, `server/render-image.test.ts`,
  `server/sessions/workspace/git/git.test.ts`,
  `server/sessions/workspace/filesystem/fs-folder-tree.test.ts`). Baseline:
  `yarn typecheck` clean; unit gate 1,243/1,243 across 123 files. No dotenv
  file or template was opened.
- **TF0.3 provider evidence** (approved interfaces only: installed binaries,
  published schemas, shipped SDK types — no credential files):

  | Provider · version | Exposed | Absent (verified) | Unverified |
  | --- | --- | --- | --- |
  | Claude Agent SDK 0.3.201 (`claude` 2.1.272) | `tool_progress` (tool_use_id, elapsed_time_seconds — no stdout); system subtypes `task_started` (task_id, tool_use_id?, description, subagent_type?, skip_transcript?), `task_progress` (usage.duration_ms, last_tool_name?, summary?), `task_notification` (status completed/failed/stopped, summary), `task_updated` (patch.status/error) | live tool stdout | that `task_started.tool_use_id` is the Agent spawn id child calls carry as `parent_tool_use_id` (contracted by the types; no live run) |
  | Codex app-server 0.153.4 | `commandExecution.commandActions` (read/listFiles/search/unknown), `exitCode`, `durationMs`, `processId`; `item/mcpToolCall/progress` {message}; `item/commandExecution/terminalInteraction` {stdin, processId}; `collabAgentToolCall.agentsStates` {status, message}; `subAgentActivity.kind` started/interacted/interrupted/completed | a `thread/subscribe` request (the schema has only `thread/unsubscribe`, `thread/read`, `thread/items/list`); `process/outputDelta`/`process/exited` belong to a client's own `process/spawn` (never issued) | whether a child thread's `item/*` notifications reach the parent connection (needs a live spawning run; today the adapter drops other-thread notifications) |
  | Gemini CLI 0.58.0 headless | `JsonStreamEventType` = init, message, tool_use, tool_result, error, result; built-ins `read_file`, `read_many_files`, `glob`, `list_directory`, `grep_search`, `run_shell_command` | thinking, live output, task lane, exit codes (the "thought" path is the ACP surface, not stream-json) | — |
  | OpenCode 1.18.29 | the bash tool republishes `metadata.output` (the whole output so far) while `status: running`; an interrupted tool keeps `metadata.interrupted + output` on its error state; task parts carry `metadata.sessionId/parentSessionId`; child `session.status busy` | — | — |

  Live provider runs were not performed: they spend Kyle's accounts.
  Fixtures prove the adapter/browser contract for each shape; they do not
  prove the installed engine emits it.

### TF1 — Display facts and bounded evidence (✅ 2026-09-15)

- **TF1.1** additive contracts in `server/protocol.ts`: `tool_use.actions`
  (engine-verified read/list/search), `tool_update.elapsedMs`,
  `tool_result.tail/omittedBytes/exitCode/durationMs`, new
  `tool_output_snapshot` (replacement, monotonic `revision`), new
  `task_update` (running/completed/failed/interrupted/unknown + bounded
  report), `replay_complete.evicted`, `session_created.capabilities`
  (`server/adapters/capabilities.ts`). Consumers first: checkpoint schema,
  ring, tail, protocol fixtures, projection.
- **TF1.2** `capOutput` keeps a UTF-8-safe head and tail (head gets the odd
  byte); `output` stays the head so pre-TF clients see what they always
  did; `omittedBytes` counts only what this cap dropped.
- **TF1.3a–c** `server/adapters/live-output.ts`: per-call head/tail
  accumulator, 250 ms throttle with immediate final flush at settlement,
  legacy bounded delta prefix kept for old clients, `replace()` for
  engines that republish the whole output; the ring retains one snapshot
  and one task_update per id.
- **TF1.4** Codex: `commandActions` → `actions` only when every parsed
  action is read/list/search; `exitCode`/`durationMs` as facts beside the
  unchanged `isError` rule; MCP call `durationMs`.

### TF2 — Provider task and progress information (✅ 2026-09-15)

- **TF2.1** Claude: `TaskOutput`/`TaskStop` are ordinary rows with
  inspectable results; checklist CRUD still folds.
- **TF2.2** Claude: `task_started/progress/notification/updated` →
  `task_update` on the spawn's `tool_use_id` (or a task-scoped anchor);
  `skip_transcript` tasks stay hidden; `tool_progress` → `tool_update.elapsedMs`.
- **TF2.3** Codex: MCP progress lines and the agent's own stdin ride the
  running row's live output; `process/*` stays ledgered with the corrected
  reason.
- **TF2.4** Codex: a spawn's child is `running` from `item/started`; every
  `agentsStates` entry updates the same anchor with the FULL message as its
  report; `subAgentActivity` kinds map to lifecycle. Child inner activity
  is declared unavailable (`capabilities.childActivity: false`), not
  fabricated.
- **TF2.5** OpenCode: running `metadata.output` → replacement snapshots
  (suffix-only forwarding, reset on a non-extension); interrupted output
  kept ahead of the error; task parts carry lifecycle and the report;
  child busy/error map to running/failed.
- **TF2.6** Gemini: exact-name classification; nothing invented for the
  absent surfaces.

**Checkpoint TF1+TF2 (2026-09-15):** `yarn typecheck` clean; unit gate
1,271/1,271 (five dotenv-fixture files excluded, as recorded above). New
Tier-1 coverage: `live-output.test.ts`, `routine-actions.test.ts`, head/tail
`capOutput` boundaries (multibyte at both seams, zero and tiny budgets),
ring compaction of snapshots/task updates, checkpoint admission of every
new frame, Codex command facts and streaming order, Claude task lifecycle
and unswallowed TaskOutput/TaskStop, OpenCode snapshots/interruption/task
lifecycle, Gemini exact-name classification, the hello's capabilities and
the `evicted` replay flag. Committed as one coherent checkpoint.

### TF3 — Transcript projection (✅ 2026-09-15)

- **TF3.1** commentary/length absorption removed (`isShortNarration` and
  the 2-line/160-char heuristic are gone); prose of any phase or length is a
  boundary and its own readable row; phase still styles commentary.
- **TF3.2** `groupToolActivity` groups only completed, error-free, exit-0
  calls the engine classified (`actions`); commands, edits, failures, a
  nonzero exit, a running call, a turn change, and every message end the
  group; interior reasoning rides inside in order. The group's row reads
  "Read 8 files · 3 searches" with a bounded target selection.
- **TF3.3** task lifecycle: `task_update` drives the deck (newest wins); a
  task with no announcing call gets a placeholder anchor the real
  announcement fills in; `turn_end` never marks a reported-running task
  done/interrupted, and a spawn with NO engine word at turn end reads
  `unknown`; report-first data with head/tail retention.
- **TF3.4** replay loss explicit: results/snapshots for evicted openings
  become "(earlier call)" rows at turn end or replay end; a full replay past
  eviction inserts one shell notice at the top.
- Disclosure keys are wire identity (`tool:<id>`, `think:seq:<n>`,
  `fold:<anchor>`, `deck:<id>`).

### TF4 — Compact browser experience (✅ 2026-09-15; browser gates below)

- **TF4.1** thinking collapses from its first delta to a "Thinking" control
  (button, `aria-expanded`); commentary keeps normal contrast.
- **TF4.2** `ToolBlock`: running/exit/duration facts on the row, a bounded
  three-line preview for commands, head → omission notice → tail in the
  expansion, edit change counts, orphan and zero-budget wording; "live
  output unavailable for this agent" when the adapter declares none.
- **TF4.3** decks: engine state word (running/done/failed/interrupted/no
  result reported), inferred states marked, report first then activity,
  "does not report a task's own calls" for Codex.
- **TF4.4** `show details` / `hide details` in the status bar; viewport-local
  (`sessionStorage`, per session); explicit choices win over the mode and
  survive settlement, grouping, replay, and a switch away and back; a group
  or deck opens to reveal an explicitly opened descendant.
- **TF4.5** following unchanged (`use-follow-tail`); a task finishing shows
  a compact note in the activity line for 12 s; a fully completed plan
  (todo-list render, every item completed) does the same.
- **TF4.6** `RENDER_GUIDANCE` and the Codex addendum no longer demand a
  structured core in every answer; tool instructions, safety, charts, and
  action semantics unchanged.
- Found and fixed during the browser gate: the "inferred" state word's
  reduced opacity failed axe's 4.5:1 contrast (SA.1) — now marked by style
  and title, not contrast.

### TF5 — Realistic runs (scenario matrix ✅ 2026-09-15; review below)

- **TF5.1** six new mock scenarios (`exploration-flood`, `failure-recovery`,
  `parallel-work`, `noisy-process`, `gemini-shaped`, `painting-permission`;
  `tool-activity` reshaped to R2) and `server/testing/e2e/transcript-fidelity.e2e.ts`
  covering all eight spec scenarios in headless Chrome against the built
  daemon: 8/8 green. Scenario 6 (recovery) uses `SESSION_BUFFER_MAX_BYTES`
  inside the measured window `[65,410, 65,520]` where the capped result
  survives and its opening row evicts; the notice and the "(earlier call)"
  record both render. Existing suites adjusted for the new contract:
  `shell-effects.e2e.ts` (R2 group instead of the old fold; the remark is a
  visible row) and `resilience.e2e.ts` (the deck comes back already open —
  disclosure survives the replay).
- Defects found by the scenarios and fixed: the client ingress discarded
  `replay_complete` after delivering held history (the projection never
  saw `evicted`); the inferred-state word failed contrast (SA.1).
- **TF5.2** live provider comparison: run later the same day on Kyle's go —
  see the TF5.2 section below.
- **TF5.3** independent read-only reviewer (subagent) over
  `git diff d3ec718 -- server web/src` against R1–R8.

  **TF5.3 review findings (independent read-only subagent, 2026-09-15) and
  dispositions — all six fixed, each with a regression check:**
  1. Medium — Codex moved the "(exit N)" note into the TAIL for over-cap
     output, so a pre-TF client (which never sees `tail`) read a large
     failing run as clean. Fixed: the note stays on the head; test.
  2. Medium — `commandActions` was uncapped at the adapter while the
     checkpoint decoder caps `actions` at 1,000, so one pathological command
     could make a saved session unrestorable. Fixed: >200 parsed actions →
     no classification (`MAX_COMMAND_ACTIONS`); test.
  3. Low/medium — Claude dropped the task-id mapping at `task_notification`,
     so a later `task_updated` minted a second, unlabeled task row. Fixed:
     finished tasks stay mapped (oldest finished evicted when full); test.
     Residual (unverified ordering, recorded not fixed): a `task_updated`
     arriving BEFORE `task_started` would anchor on a task-scoped id and
     not adopt the later `tool_use_id`.
  4. Low — orphaned results were appended at the bottom, reordering
     history. Fixed: they sit at the top after the eviction notice; test.
  5. Low — a dead URL session's disclosure choices could be carried into
     and saved under its fallback replacement. Fixed: the same guard the
     pins use.
  6. Low — Codex re-reports every child's state on each collab call, so the
     activity note repeated. Fixed: Shell notes a task only on a state
     transition (bounded map).
  Reviewer's clean areas: LiveOutput bounds/timers, UTF-8 seams, ring
  accounting and `historyEvicted`, additive compatibility and the decoder,
  turn_end/task handling, grouping rule, trust boundary (every engine
  string is a text node), capabilities vs. actual emissions.

### TF5.2 — Live provider comparison (✅ run 2026-09-15 on Kyle's go; Codex + Claude)

One bounded turn per provider through the real adapter (raw engine events
teed) and the same prompt through the native CLI, in a throwaway workspace
with a throwaway trust file; the probe script was deleted after the run,
the captures are kept as fixtures where they prove a shape. Prompt: spawn
one subagent that runs `ls` and reports one line, wait for it, run
`echo done`, answer in a sentence.

| Provider · backend · model | Native shows | Mirafold shows | Fixture match | Finding |
| --- | --- | --- | --- | --- |
| Codex 0.153.4 · ChatGPT login · gpt-6-astra (xhigh) | `collab: Wait`, the quoted answer, `exec … succeeded in 0ms: done`; the child's own `ls` is not shown | before the fix: narration lines "…/root/list_files started/completed", a `wait` row, the `echo done` row (exit 0, `unknown` action); the child's `ls` was DROPPED (other thread id) and no deck formed | **Mismatch, fixed:** a spawn surfaces as `subAgentActivity started` with no collab spawn item, and the child thread's 35 notifications (reasoning, commentary, `commandExecution ls` with `commandActions: [listFiles]`, final answer) arrive on the parent connection | Child lane implemented from the capture: synthetic anchor per announced child, parented rows/prose, the child's final answer as report, `capabilities.childActivity: true`. Fixture: `server/testing/fixtures/codex-child-thread-fixture.ts` + Tier-1 test |
| Claude Code · API key · SDK 0.3.201 (`claude` 2.1.272) | `stream-json`: assistant/user frames, `task_started/progress/updated` | Agent row → `task_update running` (task_started, tool_use_id = the Agent id) → child `Bash ls` nested (`parent_tool_use_id` = the Agent id) → `task_progress` (last_tool_name Bash) → `task_updated completed` (no tool_use_id; landed on the same anchor) → `task_notification completed` with the summary as report → the Agent result → root `Bash echo done` | **Match**: every identity claim the fixtures made holds; the round-1 fix for the late `task_updated` was exercised for real | none |
| Gemini CLI, OpenCode | not run (no unverified claims for them; both have exact-name fixtures) | — | — | — |

Spend: one Codex turn on the ChatGPT plan, one Claude API turn; nothing
created or published; workspaces deleted.

### TF6 — Verify and hand off (✅ local candidate 2026-09-15; push/PR await Kyle)

- **TF6.1 docs:** `docs/ADAPTERS.md` (I4 rewritten; capability table rows
  for tool records, live output, task lifecycle, subagent lane; TS.8 and
  TS.11 revised; new "Bounded, honest evidence" and "Declared
  capabilities" sections), `README.md` (the compact transcript and
  `show details`), this Phase TF section. No doc promises full logs, calls
  every nonzero exit a success, or says commentary folds or subagent prose
  is dropped.
- **TF6.2 final gates on `bd520ca`** (source == the built `dist` /
  `dist-server`; every browser gate ran through the isolated daemon harness
  on the BUILT bundle, Chrome 152 via playwright-core 1.61.1, managed
  chromium/firefox/webkit for the matrix):
  - `yarn typecheck` — clean.
  - Unit gate — 1,288/1,288 across 128 files (five dotenv-fixture files
    excluded: `server/project-env.test.ts`,
    `server/project-env-safety.test.ts`, `server/render-image.test.ts`,
    `server/sessions/workspace/git/git.test.ts`,
    `server/sessions/workspace/filesystem/fs-folder-tree.test.ts`).
  - Tier-2 (`yarn build:server` + `.itest.ts`, `--test-concurrency=1`,
    `fs-folder-tree.itest.ts` excluded) — 185/185 on `2c2e85c`; server
    sources are byte-identical on `bd520ca` (only web files and PNG
    baselines changed after), so the result stands.
  - Tier-3 (`yarn build` + every `.e2e.ts`) — 153/153 on `bd520ca`, one
    contiguous run.
  - UI matrix (`yarn test:ui:built`: managed browsers + Ubuntu visual
    baselines) — 11/11 on `bd520ca`; five baselines regenerated after
    inspecting each diff (status bar only).
  - NOT run: `yarn test:live` (spends provider accounts), remote CI (needs
    a push), `scripts/packaged-pass.mjs` (a release artifact, out of scope).
- **TF6.3 delivery:** four signed commits on `feature/transcript-fidelity`
  (`974930f`, `3c487f9`, `2c2e85c`, `bd520ca`) from `next` @ `d3ec718`.
  NOT pushed, no PR — Kyle's git rule: a push and a PR are each his
  explicit ask. Nothing touched `main`, no tag, version, or release.
  Prerequisite to the PR: Kyle says "push" / "open the PR"; the branch then
  needs the current-head CI and the automated review comments read and
  answered before he decides on the merge.

**PR #120 (opened 2026-09-15 on Kyle's ask) — review record.** Six Codex
review rounds over `bada70f` → `c76fde5`, CI green on every head: 29
findings, 28 verified and fixed with a regression check per class, one
dismissed with a recorded reason (the legacy `output` head is half the
64 KB budget for pre-TF clients — the spec's own R7 contract; the wire
comment claiming otherwise was corrected). Round 6 completed with no new
findings. Classes fixed include partial task-update merging, OpenCode
interrupted/background tasks, own-property routine-tool lookup, aggregate
change-count bounds, screen-reader task notes, terminal errors settling
the thinking row, orphan/placeholder reconciliation, per-session note
ledgers, bounded `LiveOutput` comparison state, the collab fan-out budget
(one report budget, ≤500 updates per result), one disclosure key for live
and replayed thinking rows, and clamped task identity (200/64 code
points). Per-round bodies → PLAN-ARCHIVE.md, “Moved 2026-09-15 (prune —
completed bodies).” **Merged into `next` as `6b84254` on 2026-09-15 on
Kyle's "merge"** (no version bump, tag, or release). Follow-ups: PR #121
corrected the stale OIC.3 record (`4f2f3e4`); the Codex child-thread lane
found by TF5.2 is PR #122 (`fix/codex-child-lane`, `5d0937d`), open at
the time of this prune. **PR #122 review round 1 (2026-09-15; CI green on
`5d0937d`):** eight Codex findings, all verified against the code and fixed
with a regression each — a child's Mirafold render/image call painted
session-level UI (now an honest parented record); a child that outlived the
parent's turn lost its later items and never settled (known child threads
route regardless of the active turn, bookkeeping lives until the engine's
terminal word); an exhausted prose budget still emitted empty deltas; child
reports were retained engine-sized (now capped at retention, released at
the terminal word); items past the child-item flood cap surfaced as root
output (now dropped whole, said once); a child's own spawn lost the
grandchild (adopted under the child's deck, the nearest visible ancestor);
child `dynamicToolCall`/`imageView`/`imageGeneration`/`sleep` were silently
discarded; the synthetic anchor could exceed the checkpoint id budget (a
digest past 200 characters). **Round 2 (`acdd669`, CI green):** five
comments re-anchored the round-1 findings at their new lines (each verified
fixed); four new findings, all legitimate and fixed with a regression each —
a child notification buffered between `close()` and the process exit still
emitted (no emissions after close now, and no ask is raised after close);
a child's typed stdin, MCP progress, and patch snapshots fell through the
child switch (routed through the same bounded live-output/update paths);
a child's approval ask reached the bar unattributed (now carries the deck's
`parentId`); an adopted grandchild was not marked running, so a root
turn end forgot it mid-flight (marked running from its spawn, released at
its terminal word). Mutation-checked: the close and grandchild
regressions fail when their fix is removed. **Round 3 (`5d7b07f`, CI
green):** nine re-anchored earlier findings (verified fixed) and three new,
all legitimate, fixed with a regression each — the root turn's end denied a
background child's open approval ask (`PermissionLedger.denyAll` gained a
`keep` predicate; child-attributed asks survive the sweep, bounded by their
own timeout); a settling child forgot a grandchild that was still running
(no cascade — each thread settles on its own terminal word); a child's
terminal word left its streaming rows unsettled, so a pending snapshot
could fire after the task was over (rows flush before the terminal
update). The ask-retention and flush-first regressions were
mutation-checked. **Round 4 (`17e7ec4`, CI green):** three new findings,
all legitimate, fixed with a regression each — a child preserved past the
root turn read "running" forever after the app-server exited (the exit
handler now gives every preserved child a terminal `interrupted` word,
streaming rows flushed first); an approval for a child item the flood cap
refused to track reached the bar unattributed (attribution falls back to
the request's thread); a child turn that ended `failed` was dropped, so a
provider/model failure read as a completed task (the failure is a `failed`
task update with the engine's capped diagnostic, and the activity item's
later "completed" keeps reading as failed). All three mutation-checked.
**Round 5 (`49b0062`, CI green):** two new findings, both legitimate,
fixed with a regression each — a child's written plan (`item/plan/delta`
and the `plan` item) was dropped from its lane (now commentary in the deck,
never its report); a background child's late traffic after the root
`turn_end` re-opened the busy state nothing would close (the phone's Send
became a Stop that stopped nothing) — fixed in BOTH reducers: the browser's
turn reducer (subagent traffic proves busy only while a turn is open) and
the daemon's session-state reducer (subagent traffic or a task lifecycle
word never re-marks an idle session working), the second being the same
class on the fleet row for any adapter with background children.
Mutation-checked. **Round 6 (`9ce36fa`, CI green):** three new findings,
all legitimate, fixed with a regression each — a background child's ask
survived in the ledger but vanished from every UI at the root `turn_end`
(both reducers now keep subagent-attributed asks: the browser's ask list
and the daemon's fleet mirror, which holds the row at "permission" and
lifts to idle when nothing is underneath); a child's late patch snapshot
rode `tool_update` with no parentage and re-marked the fleet row working
(`tool_update.parentId`, optional/additive); the interrupt-grace kill
detached the client before the exit handler's identity guard, so a
background child dying with the process kept its deck running (the
detaching path gives the child its terminal word). Mutation-checked.
**Round 7 (`1320206`, CI green):** three new findings, all legitimate,
fixed with a regression each — the checkpoint schema lacked
`tool_update.parentId`, so the admission gate dropped every parented
update before buffering or fan-out (the round-6 fix was inert on the wire;
schema widened; the registry-admission regression is the one that fails
without it — the store's loader tolerates the field either way); a child's
open ask outlived the app-server's death for up to its timeout (process
teardown denies subagent-attributed asks along with abandoning the
children); an adopted grandchild spoken to again after settling was never
marked running, so a root turn end forgot it (a `started`/`interacted`
for an already-adopted thread marks it running again). Mutation-checked.
**Round 8 (`73711c3`, CI green):** four new findings, all legitimate,
fixed with a regression each — a background child's throttled snapshot
timer could fire after `close()` (`LiveOutput.discard()`: every timer
dies unemitted); a child restarted after a failed turn had the old failure
pinned on its retry's completion (a running lifecycle clears the marker);
the child-flood notice after the root turn re-marked the fleet row working
(a `notice` never re-marks an idle session working — the daemon reducer);
a child interrupted mid-call left its row running inside a terminal deck
(every unfinished child row gets an honest `(interrupted)` result before
the terminal word). Mutation-checked. **Round 9 (`1f98ef5`):** the Codex
re-review completed with NO new findings. Tally over the PR: 30 findings
across eight rounds, 30 fixed with a regression each (the reducer and
schema ones mutation-checked), none dismissed; all 33 review threads
resolved. Rounds 5–8 were one new state — a background child outliving
the root turn — worked seam by seam into both busy reducers, the ask
ledger and mirrors, the checkpoint schema, and the live-output timers.
The PR awaits Kyle's merge decision.

**Residuals (recorded, not hidden):** RESOLVED by the TF5.2 live run —
Codex delivers a child thread's items on the parent connection (lane
implemented) and Claude's task identity holds live. Remaining: reasoning
titles — no engine exposes one on these surfaces, so the label is
"Thinking"; Gemini/OpenCode not compared live (no unverified claims).

---

## Session-switch tail follow (2026-09-15; Kyle-reported, diagnosed by probe)

Kyle: a cockpit-panel session switch "does the lightning fast scroll from
way up to down low" (the old flash, back) and "doesn't transition fluidly".
Measured, not guessed: a scroll-geometry probe on the real built app (mock
agent, two overflowing sessions, an actual cockpit-link click, rAF + 4 ms +
MutationObserver sampling from document start) on BOTH the current `next`
and the pre-TF `d3ec718`. Plain prose transcripts land at the tail on the
first painted frame in both trees (the CF.1 layout effect holds). A target
with paintings that size themselves after mount (a diagram rendering in its
frame, an image, an artifact, a chart in a response document) also lands
at the tail — and then grows by ~560 px over the next second with NO
transcript change, so nothing re-follows and the reader sits above the
bottom until the next message jumps them down. Identical in both trees: not
a TF regression, a gap CF.1 never covered.

- [x] **Fix:** the scroller's content is one `.zone-content` box (flex-fill,
  same column rhythm; visual baselines pixel-identical, 11/11) and
  `useFollowTail` observes it with a ResizeObserver that re-pins the tail
  inside the same frame while following. Probe after: 1,191 → ≤5 away
  samples, all single-frame measurement artifacts. `follow-tail.e2e.ts`
  gained the growth case (fails without the observer); full Tier 3, the
  unit gate, and the UI gate green. Branch `fix/follow-tail-resize`.
- [x] **Cold review (fresh agent, with its own headless-Chrome probes):**
  no defect in the product change; two in the new test, both fixed — its
  "no two consecutive away frames" rule failed correct behavior when two
  paintings finished sizing on adjacent frames (now: no run of ten, since a
  stranded reader is away for hundreds), and it could pass without the
  observer when every painting sat above the viewport (Chrome's scroll
  anchoring absorbs growth above the fold; the last turn is now a diagram,
  so the growth lands inside the viewport). One adjacent pre-existing gap
  taken along: the scroller's own box shrinking (composer autosize, phone
  keyboard, window resize) never re-pinned; the observer watches the
  scroller too. Growth e2e 3/3 with the fix, 3/3 failing without it; UI
  gate 11/11. Watching the scroller exposed one test that had leaned on
  the old gap: `activity.e2e.ts`'s keyboard-scrolling case demanded more
  than 200 px of scrollback after ONE PageUp in a 220 px viewport (one
  PageUp is 192 px), which only held because the permission bar's arrival
  used to leave the reader 52 px above the tail; the threshold now says what
  it means (past the follow slack, 100 px). Process note: the first push of
  the review round went out on a 153/154 Tier 3 because the push was
  chained behind the run instead of gated on its result — corrected here.

## Release 0.10.0 (2026-09-16; Kyle: "okay lets get it going then")

Kyle chose 0.10.0 over 0.9.2: Phase TF's compact transcript, native Gemini
sign-in, and the Codex child lane are feature-sized. Flow b per
`docs/RELEASING.md`: `release/0.10.0` cut from `next` @ `7c4d59d`, notices
regenerated (unchanged), version bumped, release PR #124 → `main`.

- [x] **Release-review fixes (PR #124's Codex review, four findings, all
  legitimate)** → `fix/release-review-0.10.0` off `next`, each with a
  regression that fails without it: appended folder pages kept insertion
  order (a directory on a later raw page sat below the earlier page's files;
  the accumulation is re-sorted with the daemon's exact order); a task
  restarted after a terminal word carried the old report and duration into
  its `running` frame in BOTH the ring and the projection (a restart is a
  new attempt); replayed `task_update` frames were skipped whole, so the
  completion-note ledger was empty after a reload and a republished terminal
  state read as news (`task-notes.ts`: replay seeds silently, live
  transitions note); OpenCode's `startTurn` cleared child-owned parts and
  message roles, so a background child's next snapshot re-announced its row
  and its prompt echo replayed as narration (root-owned records only; a
  child's records go with its terminal word). Gates: typecheck, unit, Tier 2.
  **Fix PR #125's own review (four findings, all legitimate, fixed):** a
  child's final snapshot can trail its terminal word, so its records are
  released at the next root-turn boundary (the root's own straggler rule),
  not on the spot; retained child records counted against the root turn's
  per-turn cap and could starve it (root and child records are capped
  separately); a restarted task still showed the anchor call's earlier
  output as "report so far" (`lifecycle.restarted` suppresses the fallback
  until this attempt reports); its live clock kept the first attempt's
  start (the anchor's `startedAt` refreshes on restart). Mutation-checked.
  **Round 2 (three findings, all legitimate, fixed):** the restart mark did
  not survive a full replay (the ring coalesces the terminal frame away) or
  a reportless terminal frame — `task_update.restarted?: true`
  (optional/additive, checkpoint schema widened) rides the ring's retained
  frame until this attempt reports; a tail-replayed restart started a live
  clock at reconnection time (the anchor now reads as replayed — no clock);
  an OpenCode child running again before the next root prompt was still
  marked settled and lost its records at that boundary (running unmarks
  it). Mutation-checked. **Round 3 (one finding, fixed):** a first `running`
  after the turn end's `unknown` guess read as a restart; only a terminal
  word (completed/failed/interrupted) starts a new attempt, in both
  reducers. Mutation-checked. **Round 4 (one finding, fixed):** a viewport
  that last saw the old attempt still running and tail-resumed onto the
  ring's wire-marked `running, restarted` frame still carried the old
  attempt's report and clock (the wire mark now counts as a new attempt
  for the carry guards and the anchor reset). Mutation-checked. **Round 5
  (three findings, fixed):** every reportless frame carrying the ring's
  mark reset the clock again (the reset happens on the attempt boundary
  only — the terminal-to-running transition or the mark newly observed);
  the old attempt's still-open child call read as the new attempt's current
  action (retired as settled with the interrupted outcome, kept inside the
  deck); an OpenCode lane settled while a grandchild routed to it was still
  busy, releasing its records at the next root turn (a lane waits for every
  busy descendant before it counts as settled). Mutation-checked. **Round 6
  (two findings, fixed):** the ring dropped the restart mark once the new
  attempt reported, so a viewport resuming after that saw an ordinary frame
  and kept the old clock and the old attempt's open calls — the boolean
  mark is replaced by `task_update.attempt?: number` (optional/additive;
  stamped by the ring at each terminal-to-running transition and carried on
  every later frame of that attempt; schema widened), and the projection's
  attempt boundary is "the attempt number changed" or the local transition;
  an OpenCode lane whose child idled before a descendant went busy never
  completed again on the descendant's idle (a re-run lane re-enters the
  idle-completes set). Mutation-checked. **Round 7 (one finding, fixed):**
  the attempt number lived only on the evictable frame, so a task whose
  earlier frame the ring evicted restarted at "2" when really on 3 (the
  ring keeps a bounded per-task attempt map beside the buffer, restores it
  onto a recreated frame, and rebuilds it from a checkpoint).
  Mutation-checked. **Round 8 (three findings, fixed):** the side map kept
  the attempt but not the last state, so a terminal frame evicted before
  the next running one could not count as the boundary (it remembers both);
  on a full replay the ring's re-appended task frame trails the current
  attempt's own calls, so a first-seen marked frame retired them as the old
  attempt's (retirement and the clock reset happen only across a KNOWN
  prior); an OpenCode child busy again after a root turn had consumed its
  settled marker never completed on its idle (a lane that ever settled
  re-arms idle-completion). Mutation-checked. **Round 9 (one finding,
  fixed):** on a tail resume the ring's re-appended task frame can trail
  the current attempt's own call, and with a known prior the boundary
  retired that call — a subagent's `tool_use` now carries its parent's
  `attempt` (optional/additive, stamped by the ring; schema widened) and
  the boundary retires only earlier attempts' open calls.
  Mutation-checked. **Round 10 (two findings, fixed):** an OpenCode child
  idling while a grandchild on its lane was still busy completed the task
  early (a lane completes only when nothing routed to it is busy; the last
  descendant's idle completes it); a first-seen replayed attempt frame
  skipped the boundary wholesale and left attempt 1's open call as the
  deck's current action (now that every subagent call carries its attempt,
  the first-seen frame is a boundary that retires only older attempts'
  calls). Mutation-checked.
  **Growth e2e on CI (2026-09-16, under observation):** the round-9 head
  (`d5007b4`) failed the #123 growth e2e a second time with the identical
  `gap=510` (first: round-7 head, whose same-commit re-run passed); local
  runs never fail it. Two hypotheses were pinned as deterministic e2e
  guards and both PASS (a layout shift above the viewport; a content shrink
  clamped by a forced layout), so neither is the cause. CI and local run
  the same Chrome 152.0.7977.82 + playwright-core 1.61.1. The growth test
  now carries its evidence out on failure (frame timeline around the first
  departure from the tail, per-row heights, pill state). Kyle chose to push
  and observe (`fbdd8b6`) rather than probe further blind. That run passed
  the growth test and failed the NEW shrink guard at its precondition —
  `overflow=0 after 6 turns`, the round-5 signature, now twice — which named
  a cause: `waitTurnIdle` waits only for `.activity-line` to DETACH, and
  that line mounts on the daemon's `user_prompt` echo, not on Enter. A
  probe measured a 30–50 ms window after `press("Enter")` with no line yet
  (3 of 4 turns locally), inside which the idle wait resolves on a turn
  not yet started; a slow runner sends the next prompt in that window and
  a burst of six ends with nothing rendered. Fix (test harness only):
  `typePrompt` and `fillTranscript` wait for the echoed user row before
  the idle wait (probe 4/4 after). Plausibly the same window behind the
  growth e2e's `gap=510` (its prompt loop uses the same pair) — not proven.
  PR #125 merged into next (`77ee6b8`); next merged into the release branch
  (`6b2e556`), #124 re-reviewed. **Release review round B (three findings,
  fixed on `fix/release-review-0.10.0-b`):** a terminal `error` without a
  `turn_end` (the adapter-crash path the mock scripts) closed prose but left
  the turn's tool batch open, so in-flight calls stayed running until some
  later `turn_end` and the next prompt's calls were filed behind the dead
  batch (the projection's turn settlement is now one helper shared by both;
  a trailing `turn_end` after the error is a no-op); a live `task_update`
  with state `unknown` reached the fallback word "ended" and the shell
  announced a task over that may still run (unknown is recorded, never
  spoken); both Codex (`endTurn`) and OpenCode (`startTurn`) cleared the
  per-subagent narration budget at the root-turn boundary while a
  background child's lane stayed routable, granting a looping child a fresh
  64 kB allowance and another elision marker every turn (the budget now
  keeps the lanes of children still running: Codex's `runningChildren`
  anchors, OpenCode's busy + unsettled background lanes). Five regression
  tests, each mutation-checked. #126 merged into next (`366d358`); next
  merged into the release branch (`75d2d6a`), Codex clean on it; its CI
  Tier 2+3 failed `desktop-children.itest.ts` DA.3 a SECOND time
  (`timed out waiting for error` after the prompt: the real engine child
  has a 15 s budget to fail on stripped credentials — it took longer on the
  runner; first: round-6 head, whose re-run passed). Same-commit re-run
  PASSED (no code changed between runs) → **#124 MERGED into `main`
  (`5a59e8d`)**. `npm pack` on main: sha256
  `ec29873a5b3217cf49ccb9b51b9037ac29aad2810215e502793ea1da3469c2bb`; tag
  `v0.10.0` signed with that hash as its message and pushed → Release run
  35108876902: "verify + pack" green; "publish with provenance" waited on
  the `npm-publish` environment, approved via the API on Kyle's word in
  chat ("i approve"), then published `mirafold@0.10.0` with a signed
  provenance statement (sigstore log index 2866050836). **Verified
  (step 6):** `npm view mirafold version` = 0.10.0 (visible ~2 min after
  publish, tarball ~2.5 min); the registry tarball's sha256 equals the tag
  message; `node scripts/packaged-pass.mjs` against the global install of
  the published package: 9/9. Sync `main` → `next` via
  `sync/main-into-next-v0.10.0` (step 7) carries this record.
  **Recorded intermittent (not chased):** the round-5 head's CI Tier 2+3
  (run 35060430431) failed `follow-tail.e2e.ts` "desktop: the pill…" at
  its own precondition — `overflow=0 after 6 turns`, i.e. six completed mock
  turns painted NO scrollback at all — while the same file passed CI on
  #123, #124, and every other #125 head, and passes 3/3 locally on the
  round-6 tree. Zero (not "a little short") overflow after idle turns would
  mean the turns rendered nothing; one occurrence, cause unnamed. Same
  family as IH.F / CR.2 until it recurs with evidence. Two more on later
  heads, each a different test in code this branch never touches: the
  round-6 head's Tier 2 `desktop-children.itest` DA.3 timed out waiting for
  the engine's error; the round-7 head's `follow-tail.e2e` growth case (the
  #123 fix, green on #123/#124 CI and 3/3 locally) settled with gap=510 —
  and the SAME commit's re-run passed 158/158. A scroll-anchoring
  hypothesis for that one (a shift above the viewport detaching the reader)
  was probed deterministically and held, so it stays as a guard test, not
  an explanation. Verdict: runner flakiness on 2026-09-16; three different
  tests, one re-run green, no cause named.

## Phase CPERF — Checkpoint performance (opened 2026-09-17; Kyle-directed: "execute on this" on `mirafold-checkpoint-performance-spec.md`; branch `feature/checkpoint-performance` → `next`)

Kyle's symptom: ~30 s of unresponsiveness with five busy long-running
sessions, then recovery. Not reproduced as such; the spec's inspected
bottleneck IS real at `next` @ `8008d49` (package 0.10.0, clean tree apart
from the untracked `decks/`): the 250 ms interior debounce called the same
synchronous `store.write()` as every boundary — whole-ring `JSON.stringify`,
then open/write/fsync/rename on the loop — once per session per 250 ms, and
five streaming sessions with real histories starve the loop that serves
every session and browser. Attribution of the original freeze to this path
stays unproven; the fix removes a measured bottleneck.

- [x] **CPERF.1 — Baseline (✅ 2026-09-17).** `checkpoint-load.bench.ts`
  (no glob matches `.bench.ts`; asserts nothing): the real registry + store,
  five mock sessions, rings seeded to ~5 MB / ~20 MB with tool results, one
  delta per session every 20 ms for 6 s (300 ticks), event-loop delay from
  `monitorEventLoopDelay`, sync/routine saves timed from outside the store.
  Before, three runs each — 5 MB: 14.2–14.9 s wall for the 6 s workload,
  loop max 405–507 ms, p99 331–358 ms, 115–120 sync saves totalling
  7.9–8.6 s on the loop (serialize ~2.0 s, write+fsync ~6.1 s). 20 MB:
  38.4–39.0 s wall, loop max 1.5–1.7 s, p99 ~1.4 s, 115 sync saves
  totalling 31.6–32.2 s on the loop (serialize ~9.4 s, write+fsync
  ~22.4 s). Every session saved repeatedly; all files ≤ 20.2 MB, within the
  count/byte caps. Focused Tier 1 (store + registry) 73/73 and `yarn
  typecheck` clean before any change. **Checkpoint A: scope confirmed.**
- [x] **CPERF.2 — Store: `writeRoutine()` (✅ 2026-09-17).** Serialize
  before the first yield (the snapshot shares the live ring array); prepare
  a uniquely named sibling temp with `fs/promises` (mkdir/chmod, exclusive
  owner-only open, `writeFile`, `sync`, close); then check the per-id
  validity token and `renameSync` in the SAME turn. `write()`/`delete()`
  invalidate the pending routine save before their own work, including
  work that then fails; one routine save per id at a time (`busy` before
  any serialization while one — valid or superseded — is unsettled);
  identity-checked bookkeeping release; temp removed on every outcome;
  `superseded` is a cancellation, never a success or an error. The sync
  path's disk stage became `writeRecordSync()` (same fd bookkeeping as the
  async path) so a test can fail it below the invalidation. Test seam:
  `routineHold()` (production adds no yield). Regressions: held save vs
  newer sync save, vs delete, snapshot stability, owner-only atomic
  round-trip, failure before/after the temp exists plus a real rename
  failure (temp gone, id not stuck busy, no unhandled rejection), busy/
  independence/identity.
- [x] **CPERF.3 — Registry routing and coalescing (✅ 2026-09-17).** Only
  the 250 ms timer takes the new path; the seven boundary types and every
  lifecycle save are untouched (turn_end still lands before fanout). State
  is one in-flight promise plus `checkpointDirty`: a request while one is
  preparing only marks dirty; dirty is cleared when an attempt starts or a
  sync save succeeds, never in a completion; a save that settles
  committed/superseded with dirty state re-arms the timer once; a failed
  save logs once, marks dirty, and waits for the next stream event or
  boundary; a failed sync save/delete marks dirty. Regressions: 50-message
  burst during a held save → one payload, one follow-up with the latest
  state; continuous output saves without quiet; a boundary suppresses the
  redundant follow-up but a later message saves; boundary supersession +
  one message + settlement + silence saves that message (both orders:
  settle before and after the debounce fires); failure without retry spin.
- [x] **CPERF.4 — Lifecycle and recovery races (✅ 2026-09-17).** End while
  held (file stays gone); failed End via a real EACCES (directory write bit
  dropped) while held — session live, last good file intact, next routine
  save proceeds; failed rename via the sync disk stage — rollback kept by
  both the canceled save and the later fresh one; idle unload + reopen of
  the same id while the old preparation is held — the new entry's request
  reads busy, keeps its own dirty/timer state, and saves after the old work
  settles without touching it; a viewport's `turn_end` reads the complete
  record at once while an unrelated session keeps flowing during the held
  preparation. Tier 2: `session-recovery.itest.ts` now reads the record
  from disk right after the socket sees `turn_end`, before detaching, and
  checks no temp file outlives the stop; recovery itest + cockpit itest
  11/11. **Checkpoint B: integrity preserved** — diff read against the
  lifecycle table: no yield between the validity check and the rename;
  no completion path clears newer dirty state; every rejection caught.
- [x] **CPERF.5 — User-visible improvement (✅ 2026-09-17).** Same fixture,
  same machine, three paired runs after — 5 MB: 8.8–9.0 s wall, loop max
  149–172 ms, p99 96–109 ms, 105–114 routine saves all committed, on-loop
  2.3–2.5 s (serialization; max single 42–61 ms), off-loop wait 22–25 s,
  max 5 in flight (one per session). 20 MB: 12.2–13.7 s wall, loop max
  444–585 ms, p99 145–289 ms, 55–60 saves all committed, on-loop 4.5–5.6 s
  (max single ~155 ms), max 5 in flight. Improvement beyond run-to-run
  noise at both sizes; the residue is `JSON.stringify` of the whole ring
  plus the rename, exactly the spec's explicit limit. Real Chrome
  (`cockpit-five-sessions.e2e.ts`): five tabs each streaming a 10 s mock
  subagent turn while the driver tab switches through all five from the
  cockpit panel and types into each destination; click-to-destination-ready
  (destination's prompt echo on screen + usable prompt box) 255–634 ms
  after vs 235–437 ms on the baseline build — tiny mock histories, so this
  case is functional evidence, not a discriminator; replies ~1.1 s (the
  mock's scripted delay); all five checkpoints on disk, no temp left.
- [x] **CPERF.6 — Review and final gates (✅ 2026-09-17).**
  `docs/ARCHITECTURE.md` checkpoint paragraph rewritten (two paths, the
  guard, the measurements, the remaining synchronous costs).
  `itest-harness.ts` gained `startDaemon(env, { built: true })`;
  `packaged-checkpoint.e2e.ts` runs five sessions to `turn_end` against
  `dist-server/index.js` + the built bundle, checks each record, restarts,
  recovers all five, prompts one. **Cold review (fresh agent, read-only,
  ran typecheck + the focused unit file itself):** no data-integrity
  defect — it traced the check→rename turn, snapshot stability, both
  invalidations, the dirty-flag rules, the old-entry guard, and every
  lifecycle row, and confirmed the guard tests fail when the guard is
  removed. One real finding, fixed: a routine save's temp now lives for the
  whole asynchronous preparation, so a daemon killed mid-stream (no SIGTERM
  handler) orphaned `.tmp` files nothing ever swept; `loadAll()` now removes
  temps matching the store's OWN naming whose embedded pid no longer exists
  (never our pid, never a live process's, never a foreign name) — tested
  with a real exited child pid. Recovery semantics and crash/shutdown
  behavior are otherwise unchanged; if Kyle reads the sweep as outside the
  spec's "no crash/shutdown policy change", it is one method to drop. Three
  nits fixed: a superseded save whose temp cannot be removed now warns
  instead of reporting a failed checkpoint (disk already holds the newer
  record); the "bookkeeping released" test proved it on a fresh instance
  (now the same one); four `sleep(50)`s became `await entry.routineSave`.
  Kept as-is with reasons: the cross-incarnation `busy` re-arm is a bounded
  250 ms poll (one fsync long), not a failure retry; the identity check in
  `finally` is unreachable under the busy gate but is what the spec asks
  for; the two "loop stays free" assertions are tautological under the hold
  seam — the bench, not those lines, is the evidence for that claim.
  **Final gates on the final inputs** (tree = this branch's head): `yarn
  typecheck` clean; `yarn test` 1441/1441; `yarn test:server` 198/198;
  `yarn test:e2e` 162/162 (includes the five-session Chrome case and the
  packaged-daemon smoke against the freshly built `dist-server/index.js`).
  **Checkpoint C: ready for owner review.** Built and tested locally; the
  PR into `next` is Kyle's to merge. No version bump, tag, publish, or
  daemon restart was part of this work.

## Returning to a session mid-`!` (2026-09-18; Kyle-reported, diagnosed by reading the code; branch `fix/bang-reclaim` → `next`)

Kyle: with an interactive `!` terminal open, switching to another session
from the cockpit panel and coming back shows no terminal, and a new `!` is
refused "because behind the scenes it's still open". Cause, from the code:
the daemon keeps the PTY on the session entry (a session outlives its
viewports, by design), but the browser showed the stdin/stop bar only for
a command id it minted itself in this page lifetime, and a cockpit switch
is a plain link — a full page load. The returning tab could neither drive
nor stop the running command, and the one-PTY guard (correctly) refused a
second. Reload and a second tab hit the same wall (the code's own comment
said "Lost on refresh"). The Esc/Stop keys key off the model turn, which a
bare `!` is not, so only the cockpit's Stop could end it.

Kyle's first idea was to kill the PTY whenever the user leaves the session.
Declined on the merits: detach also fires on a socket blip, a phone
disconnect, or a second tab closing, so a Wi-Fi hiccup would abort a
running build, and a killed non-silent `!` hands its partial transcript
to the agent as a fresh turn the user never asked for. The session-outlives-
viewports promise is the product; the returning tab should reclaim instead.

- [x] **Fix:** `session_created` gains an additive `bang` field (id,
  command, silent) filled from the still-running PTY at attach; `entry.bang`
  now records the command; the shell claims the bar from that field. The
  issuer-only rule was a browser convention, never enforced server-side (any
  attached viewport with the id could already drive or kill it), and the
  relay gate on `bang_input` for non-silent commands is untouched, so a
  remote viewport gains nothing it could not do before. The "already
  running" refusal already renders in the transcript, so no message change
  was needed (the diagnosis had guessed otherwise). Tests: connection unit
  (field present/absent/silent), browser reload mid-command (bar returns,
  stdin reaches the process, stop ends it, a new `!` runs), browser cockpit
  switch away and back mid-command (same). Both browser cases fail without
  the shell change (verified by stashing it: 0/2), pass with it.
- [x] **Cold review (fresh agent, read-only):** no race between the ack
  and the replay (both are built in one synchronous attach; the PTY exit
  clears the entry before its bang_end is broadcast), no new capability for
  a remote viewport, no new exposure of the command string (bang_start
  already carried it), the field is additive. Two real gaps in the shell's
  claim, both fixed: a resumed reconnect that names the command already
  held now leaves the bar untouched (resetting its tail would have flipped
  a masked password field to clear text mid-typing); an ack that reports no
  running command now clears a stale bar (a daemon restart that killed the
  PTY, or a refusal lost with the socket, used to leave dead controls with
  no way to start a new `!`). Stale "issuer-only" comments in Shell and
  BangBar rewritten to the actual rule: a live bang_start from another tab
  is not claimed; a viewport that attaches mid-command is. Kept: that rule
  means a second tab gets the field only if it (re)attaches after the
  start — a deliberate product reading, not a bug. The cockpit test's "no
  bar on the other session" check now waits for the attach first.
- [x] **Gates on the final tree:** `yarn typecheck` clean; `yarn test`
  1442/1442; `yarn test:server` 198/198; `yarn test:e2e` 163/164 — the one
  failure is `transcript-fidelity.e2e.ts` "TF5.1 noisy process", a
  PRE-EXISTING intermittent case: run alone three times it passed 1/3 on
  this branch and 1/3 on the unmodified `next` @ fbf0e61 (same build
  procedure, no code changed between runs), while it passed in the full
  Tier-3 run and in CI earlier the same day. Unrelated to this fix (it
  exercises tool-output snapshots, not `!`); left untouched and noted here
  as owed: characterize the 70 ms snapshot cadence vs the 10 s wait.
- [x] **PR #129 Codex review, two findings, both legitimate and fixed:**
  (P1) the hosted app can be newer than the daemon it reaches over the
  relay, and such a daemon never sends the field — reading absence as
  "nothing running" would have stripped a phone's controls for its own
  command after a reconnect. The field is now tri-state: an object (running),
  `null` (this daemon reports nothing running), absent (older daemon: leave
  the bar alone). (P2) `BangBar` is unkeyed, so adopting a different
  command id after a reconnect would have inherited the previous bar's
  typed input and mask override; it is now keyed by the command id. Unit
  test updated to the explicit `null`; both browser cases re-run green.
- [x] **CI flake in the new reload case, diagnosed and fixed in the test:**
  it failed once in CI and 3 of ~43 local runs, always on the final "a new
  `!` is accepted" step. Captured on a failing run: the transcript held
  "! commands are arriving too fast — wait a moment" — the daemon's burst
  throttle (`BANG_MIN_INTERVAL_MS`, 400 ms since the last accepted start).
  Measured: the whole sequence from the first `!!` through reload, reclaim,
  stdin, and kill takes 376–546 ms on this machine, straddling the window,
  so the second command was refused on the fast tail. Product behavior is
  correct; the test now waits out the window before the second command
  (both browser cases). Reload case 10/10 alone after, cockpit case 3/3.
  The same local Tier-3 run also hit the documented recurrent CR.2 phone
  file-review timeout once (`diff-panel.e2e.ts:751`, characterized as
  active Changes-suite debt earlier in this plan), unrelated to this fix.
- [x] **Codex round 3, two P2s, both legitimate and fixed:** (a) a request
  that left with a dropped socket could be replayed as an already-finished
  start after the ack had adopted another viewport's live command, and the
  replayed start — still in `ownBangRequests` — stole the bar, whose end
  then cleared it, leaving no controls for the running command. A replayed
  `bang_start` no longer claims (the ack is authoritative), and a start for
  the id already held keeps its state (no tail reset on a resumed replay).
  (b) When a running command's start had fallen out of the bounded replay
  ring, the returning viewport got the bar but no transcript row, and the
  projection dropped its output. `bang_output` for an unknown id now opens
  an orphan row ("(earlier command — its start was not retained)"), the
  same convention as an evicted tool call; unit-tested in the projection.
- [x] **Codex round 4, three P2s, all legitimate and fixed:** (a) the
  orphan row discarded the command and silent flag the attach snapshot had
  already supplied, so a `!!` could render as `!` (implying a transcript to
  the agent); the projection now remembers `session_created.bang` and seeds
  the row from it, placeholder only for a command the snapshot did not
  name. (b) The bar's prompt-detection tail appended EVERY command's
  output, so an earlier command's replayed "Password:" could mask and
  focus the adopted command's bar; the tail now follows only the controlled
  id. (c) Against an older daemon that gives no snapshot, a replayed start
  of our own request is the only way back to the bar, so the replay-claim
  suppression applies only when the attach did report (field present, even
  as null). Projection suite 48/48 with the seeded case.
- [x] **Codex round 5, three P2s, all legitimate and fixed:** (a) a viewport
  that had only WATCHED another tab's interactive command kept no tail for
  it, so adopting it after a resumed reconnect showed an unmasked, unfocused
  password field; the tail is now tracked per command id for every command
  seen and applied to the bar only when it belongs to the controlled one
  (which also subsumes round 4b). (b) A running command whose start and
  output were both evicted had no row for its end to land on; the
  projection now materializes the snapshot's row at `replay_complete` when
  none exists. (c) Against an older daemon that reports nothing, a reconnect
  that fell back to a DIFFERENT session left the old bar mounted; a session
  change now clears it. Projection suite 49/49.
- [x] **Codex round 6, two P2s, both legitimate and fixed:** (a) a bar
  adopted after the command's own output had left the bounded history had
  no tail to mask a waiting password prompt; the daemon now keeps the last
  400 characters it actually broadcast for the running command and sends
  them in the attach snapshot (`bang.tail`, additive; the same head-capped
  stream every viewport already receives — no new exposure), and the shell
  seeds the bar's tail from it. (b) The snapshot-only row was appended after
  newer retained history although the command began before all of it; it
  now sits at the top with the other orphaned openings.
- [x] **Codex round 7, two P2s, both legitimate and fixed:** (a) for a
  command already controlled, the shell kept its own tail even when the
  snapshot carried a newer one (output shown while the socket was down can
  be gone from replayable history); a supplied tail now replaces it. (b)
  The output-cap marker was broadcast but not appended to the saved tail,
  so a snapshot could report a truncated "Password:" as the last line when
  the marker was; every broadcast frame now feeds the tail.
- [x] **Codex round 8, one P2, legitimate and fixed:** the row created from
  retained output of an evicted start was appended after newer traffic
  while the snapshot-only row was prepended; both now sit at the top with
  the other orphaned openings (ordering asserted in the unit test).
- [x] **Codex round 9, one P2, legitimate and fixed:** the snapshot-only
  row started with empty output although the snapshot's tail is exactly
  the last of what the command showed; the row now starts from that tail
  (a waiting password prompt is visible, not only masking the bar).
- [x] **Final state (2026-09-18, head 1d37ce7 + this note):** Codex round
  10 completed with no findings. Gates on that head: `yarn typecheck`
  clean; `yarn test` 1445/1445; `yarn test:server` 198/198; `yarn test:e2e`
  164/164 (the two earlier intermittent cases passed this run); CI green
  on all four checks. PR #129 open into `next`, merge is Kyle's call.

## Phase CU — Component Usage and Reliability

Opened 2026-09-19 by Kyle's implementation assignment. Work branch:
`feature/component-usage-reliability`, based on freshly fetched `next`
`5e0dec6a3a4e080bedd1881595ee43febb1e74e7`; no open PRs at kickoff. Existing untracked
`decks/` belongs to the user and stays untouched. The initial assignment
ended at a local candidate; the later review-publication continuation is
recorded below. Merge, version bump, release and production publication
remain outside this phase.

Contract: successful native edits get at most 12 actual diff rows across 3
files until the reader chooses open/closed in the existing disclosure map;
full input stays retained. Writes show content, pending/errors never imply
success. Corrected same-ID paintings recover without remounting healthy ones.
Chart validation rejects length mismatch, multiple/negative/all-zero pies,
and negative stacks at both MCP transports and browser/event boundaries.
Mixed XY kinds and meaningful equal-valued series stay faithful.

Selection experiment: one common post-fix implementation, installed Codex,
unchanged provider/model/effort; comparison/check-report/architecture/prose
control tasks in fresh/advisory/coding/coding+cold-resume contexts (16 targets
per arm, independent sessions). At most four early diagnostic observations,
one guidance candidate, eight matched confirmation observations, plus fixed
setup turns/lifecycle probes. Retain guidance only after repeated useful
improvement in two distinct task/context pairs (one after coding), with an
appropriate prose control and no duplication/discovery churn. No forced-tool
prompt counts as spontaneous selection. Native presentation is counted
separately. Repair resume only with effective-instruction evidence. Add a
complete-Mermaid-fence fallback only after an observed need and parser proof.
Unavailable live work is blocked, never a passed/no-change selection result.

**Current disposition, 2026-09-20 — narrower guidance retained; PR #130 open.**
CU.16 below records the separately authorized, frozen three-file rewrite and
its 16-target comparison. It repeatedly reduces full result-row recaps after
coding, preserves accurate reports and appropriate controls, and removes
duplicate native-edit diffs in these observations. Independent review agrees
with retention. This is a targeted improvement, not a general accuracy or
component-selection guarantee. Local build, typecheck and 1,464 permitted
unit cases pass on the exact measured source. Full CI and automated review
must run on the new published head; PR #130 stays open and unmerged.
CU.17 records the two subsequent presentation corrections from automated
review, including saved-session coverage. Their local gates pass; the final
PR description records remote validation of the resulting commit.

**Historical disposition, 2026-09-19 — original candidate discarded.**
The retained production source is `ca71a44bc75f6cb5bc797b34b58b269b739974dd`;
this final record also contains the test-only streaming-wait correction below.
Before that test correction, all 457 source files and 12 rebuilt artifacts
matched the fully tested unchanged-guidance arm exactly (hashes below). Native previews, provider normalization,
component recovery, chart/XY correctness and the proven Codex instruction
refresh are retained. The one guidance candidate was tested on all 16 targets
and discarded for observed content errors; selection redundancy remains
unresolved on this model. No Mermaid-fence fallback was justified. The notes
below preserve earlier checkpoints; they are historical, not current blockers.
The final full browser run passes 170/170 with the corrected test. The signed
local commit containing this record completes the phase; all owned validation
and live-experiment processes have exited. No further model observations are
planned. Existing untracked `decks/` is untouched.

**2026-09-19 review-publication continuation.** Kyle instructed the agent to
keep going without waiting for general approval. The verified branch was
published to `github.com/mirafold/mirafold`, after checking both fetch and push
destinations and refreshing `origin/next`. Published implementation head:
`cd47e2853772ff7d6477687761a3c747acb58406`; it is seven signed commits ahead
and zero behind `next`. The source and all production artifacts are unchanged
from the completed validation above. Compare:
https://github.com/mirafold/mirafold/compare/next...feature/component-usage-reliability

Kyle explicitly authorized “allow fixture-only CI reads”: the existing
GitHub Actions tests may read `.env.example` and synthetic dotenv fixtures.
This exception is scoped to CI fixtures; real credential files and local
dotenv inspection remain prohibited. The normal CI workflow runs without
exclusions or suppression. Local validation still excludes the six cases
recorded above.

PR #130 is open into `next`:
https://github.com/mirafold/mirafold/pull/130
The initial published head is `eb9146ee177a2d165d03a27dc8e3e3f0f16605f3`;
its DCO and Cloudflare preview checks passed, while typecheck/unit and
integration/browser checks started. This follow-up commit only updates the
planning record. Production source/artifacts remain the verified candidate.
Next: inspect final CI results and every automated review comment, reproduce
any claimed failure before changing code, and fix verified findings on this
same branch. Keep the feature PR open; merge and release are separate actions.

**Historical candidate disposition at `64e5da1` — then phase incomplete.**
Executable/test source and behavior documentation:
`89e5fa0240a99c959673753593f63fc4fa90f0fd` on the branch above. The following
planning-only commit records this evidence. No remote
mutation, dependency addition, wire-shape change or selection-guidance change.

**Verified environment and baseline.** Node 22.23.1, yarn 1.22.22, Codex
0.154.0, installed Gemini CLI 0.60.0. Native metadata-only calls reported
`gpt-6-astra`, `xhigh`, default OpenAI provider and ChatGPT account type;
credentials were not read. Browser launch readiness passed for system Chrome
153.0.8010.47, managed Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5.
The baseline focused suite passed 320/320 and baseline typecheck passed
(`/tmp/cu-baseline.log`, `/tmp/cu-baseline-typecheck.log`). Source/probes
confirmed the collapsed native diff, stuck boundary, Gemini native-name
mismatch, mixed-kind conversion and accepted unsupported charts before edits.

**Implemented and deterministically verified.** Shared bounded edit
preparation and compact previews; disclosure uses existing tool/session keys;
neutral unsuccessful input labels; writes without invented added-line counts;
Gemini edit/write normalization; failed
same-ID recovery at inner, transcript and pin boundaries; shared chart
semantics before either tool transport acknowledges; conservative mixed-XY
fallback with meaningful same-kind series retained. Browser accessibility
also exposed theme colors on the wrong surfaces: diff context/newline text
now uses the pinned code foreground and header counts use theme accents.
Documentation changes explain these behaviors and source-confirmed provider
compatibility; tests/fixtures are separate from production code.

The initial `yarn build`, `yarn typecheck`, `yarn test` (1,456/1,456), and
`yarn test:server` (199/199) passed. Logs: `/tmp/cu-final-build.log`,
`/tmp/cu-final-typecheck.log`, `/tmp/cu-final-unit.log`,
`/tmp/cu-final-server.log`. The server tier exercises the rebuilt stdio MCP
binary. An earlier full server run had 198 passes and one interruption-test
failure from `fs_changed` while the working repository was being edited;
the test watches that repository, and the registry sends this notification
independently of turns. Three unchanged isolated runs passed, then the full
rerun passed with workspace edits paused. No interruption code/test changed.

**2026-09-19 resumed validation correction.** Kyle explicitly approved
continuing. Two built-daemon native-preview browser cases then passed
(`/tmp/cu-approved-native.log`), including keyboard expansion, reload,
explicit collapse, session switching, child attribution and axe checks.
Screenshot inspection established that BOTH used the dark application theme:
the phone case's Playwright `colorScheme: "light"` does not select Mirafold's
stored theme. The test now selects Standard under Light themes through the
visible phone Settings controls, asserts `data-theme` before checking the
preview and after reload, and awaits execution. The desktop screenshot is
`/tmp/cu-evidence/native-desktop.png`. At that checkpoint `native-phone.png`
was phone DARK evidence; renewed validation below replaced that path with the
corrected, inspected phone LIGHT screenshot. The earlier mounted-source light check below
remains valid. At `64e5da1`, production code had not changed since `89e5fa0`.

The original-repository daemon harness invokes the project dotenv loader,
and a repository `.env` exists (existence only was checked). The original
browser suite was stopped after this was discovered, with 57 passing cases
but no completed-suite result (`/tmp/cu-approved-e2e.log`, exit 130). Those
earlier daemon runs did invoke the forbidden file-loading path; contents
were not displayed. Subsequent daemon checks use
`/tmp/cu-safe-checkout-xzz9dua9`, copied from tracked `763a214` files with all
four dotenv filename patterns excluded; dependencies and sibling relay
source are linked, and its frontend/server were rebuilt. This is a disposable
validation copy, not another project work branch.

The copy's build and typecheck pass (`/tmp/cu-safe-build.log`,
`/tmp/cu-safe-typecheck.log`). Its permitted unit subset passes 1,450/1,450
(`/tmp/cu-safe-final-unit.log`): exclude `server/project-env.test.ts` and skip
the PTY dotenv-loading and Git secret-staging cases. These six existing tests
read or stage dotenv contents, including synthetic fixtures; they are not
rerun under the current rule. An earlier isolated full-unit attempt had
1,452 passes and an import failure because `.env.example` was deliberately
absent; it is superseded by this bounded result, not claimed as a full pass.
An initial isolated server run began before its relay link and frontend build
were ready; all four affected files passed after setup was complete (50/50,
`/tmp/cu-safe-setup-recheck.log`). The subsequent complete isolated
`yarn test:server` passed 199/199 (`/tmp/cu-safe-final-server.log`), exercising
the rebuilt stdio MCP bundle. Final original-source typecheck with the phone
fixture correction also passed (`/tmp/cu-resumed-typecheck.log`).

Mounted Chrome checks passed 3/3 (`/tmp/cu-mounted-verified.log`): real Codex
normalization and confirmed Gemini inputs through projection into the source
OutputZone; desktop 1280 dark and phone 390 light; bounds, long paths,
keyboard expansion, explicit collapse/replay/session switching, details mode,
child attribution, pending/error rows and unsigned writes. Inner/outer throws,
invalid historical chart correction, unchanged failing content, healthy state,
focus and pins are exercised. Both themed native fixtures passed serious/
critical axe checks. Inspected screenshots:
`/tmp/cu-evidence/mounted-native-desktop.png` and
`/tmp/cu-evidence/mounted-native-phone.png` (inline-render copies under ignored
`dist/cu-evidence/`). These are mounted-source evidence, not built-daemon
browser acceptance. No visual baselines were changed.

**Engine-observed lifecycle, not model selection.** Isolated real app-server
requests to a local synthetic Responses endpoint retained the complete current
Mirafold developer policy and a repository instruction sentinel on fresh,
warm and cold-resumed turns, preserving thread identity and the probe's
model/effort. The probe deliberately used no credentials, local provider,
`gpt-5.6-terra`/medium and synthetic replies, not the installed hosted model.
Supplying changed `developerInstructions` on cold resume kept the original
developer instructions; the supported `config.developer_instructions`
override did too. At that checkpoint no production lifecycle change was made:
omitted resume instructions did not cause loss, while refreshing older saved
instructions remained unresolved. Compaction was not exercised. Evidence:
`/tmp/cu-lifecycle-policy.mts`, `/tmp/cu-lifecycle-policy.log`,
`/tmp/cu-lifecycle-eqd5gm/`; alternate override probe
`/tmp/cu-lifecycle-config.mts`, `/tmp/cu-lifecycle-config.log`,
`/tmp/cu-lifecycle-GuRH2B/`; installed schema `/tmp/cu-codex-schema/`.
All probe threads/workspaces and captured requests were synthetic.

A further installed-engine probe established that `thread/inject_items` can
append a developer message without a user turn and retains that message on
warm turns and after cold resume. The full current policy and repository
sentinel, thread identity, model and effort remained present; both the old
and new developer sentinels remained in the request. Evidence:
`/tmp/cu-lifecycle-inject.mts`, `/tmp/cu-lifecycle-inject.log`, request bodies
under `/tmp/cu-lifecycle-dx4hYU/`. That probe established the native mechanism;
the subsequent implementation and verification are recorded below.

**2026-09-19 autonomous continuation — historical instruction refresh implemented.**
Retained implementation source:
`62da0583e3dbdf424dd1935462d5ccadaedc01cf` (signed local commit on the existing
feature branch, including all earlier CU changes). This subsequent planning
commit records its final identity; no remote action was taken.

Kyle renewed authorization to complete CU autonomously. Codex now records
the SHA-256 version of acknowledged Mirafold instructions in the existing
owner-only session checkpoint. A fresh thread receives the current policy
at start. An unknown or older saved version receives one native developer
update before its resumed user prompt; acknowledgment immediately checkpoints
the version. Warm turns and same-version cold resumes do not append it again.
Resume also supplies the current developer configuration for future context
reconstruction. User prompts, provider thread identity and permission settings
are preserved. The shared render guidance itself has not changed.

Older engines without `thread/inject_items` remain usable with an honest
notice. The native protocol's exact unknown-method `-32600` response and
standard `-32601` are recognized; malformed-argument and other errors stop
the prompt without recording success. Closed/interrupted startup turns cannot
acknowledge or announce buffered replies. A process crash or failed checkpoint
after native acknowledgment can cause a repeated update on the next resume;
there is no cross-process atomic transaction between the native history and
Mirafold's local checkpoint.

The actual modified `CodexSession`, installed Codex 0.154.0 and synthetic
Responses endpoint reproduced an older thread, refreshed it, then exercised a
warm turn, a new adapter/process resuming the same thread/version and a fresh
thread. Each outgoing request held exactly one copy of the current policy;
the old thread received one injection total across all three adapter turns,
and the fresh thread needed none. Repository sentinel, model/effort and
thread identity checks passed. This used no credentials or hosted model:
`/tmp/cu-lifecycle-adapter.mts`, `/tmp/cu-lifecycle-adapter.log`, captured
requests and metadata in `/tmp/cu-lifecycle-tzPNWW/`. Compaction remains
unobserved; native source/config supports the future-context setting, but
this is not a claim of an observed compaction run.

The independent review found the native unknown-method error-code difference
and a buffered-response race around close/interrupt. Both were reproduced
and fixed. Four faithful buffered success/rejection cases failed before the
guard fix (`/tmp/cu-instructions-close-before.log`) and passed afterward;
the final guidance-focused check is 12/12
(`/tmp/cu-instructions-final-races.log`). The reviewer closed the lifecycle
review with no additional material finding. Final permitted unit verification
passes 1,464/1,464 (`/tmp/cu-instructions-verified-unit.log`); the same six
dotenv-consuming cases remain excluded. Final typecheck passes
(`/tmp/cu-instructions-final-typecheck.log`). The built frontend and server
pass (`/tmp/cu-instructions-build.log`); the final server run also rebuilds
the server after the race corrections.
Final isolated `yarn test:server` passes 199/199
(`/tmp/cu-instructions-verified-server.log`). The retained code has passed
all permitted deterministic checks; the browser/live limits below remain
separate. Owned validation and probe processes have exited.

**Historical blocked acceptance gates — resolved by renewed validation below.** The initial sandboxed browser navigation failed
with `net::ERR_ACCESS_DENIED`. Kyle's subsequent approval allowed the two
built native-preview cases above and the interrupted full run. After moving
validation away from dotenv files, the execution layer rejected the elevated
`yarn test:e2e` command in the isolated copy with only “rejected by user”; no
further reason was supplied, and that rejected action was not retried or
bypassed. The corrected built phone-light case, integrated
paint/reject/correct socket-to-browser checks, complete `yarn test:e2e`,
`yarn test:ui` and visual baseline review remain outstanding. Mounted source
checks do not replace them. The hosted 16-target unchanged-guidance matrix
was not started: its required actual-adapter/browser observation remains
unavailable. There are
zero scored hosted observations, no candidate arm, no confirmations and no
evidence of improved discretionary selection. Gemini compatibility is from
the installed source plus adapter/browser fixtures, not a live Gemini turn.

The latest renewed approval produced another execution-layer rejection of
the elevated isolated `yarn test:e2e` command with the same “rejected by user”
message. A safer focused attempt within the existing sandbox required no
elevation but both native-preview cases failed at navigation with
`net::ERR_ACCESS_DENIED` (`/tmp/cu-sandbox-native.log`). Neither result is
a feature assertion failure or permission to bypass the browser restriction.

Selection fixture facts and natural task/setup prompts are prepared in
`/tmp/cu-selection-fixtures/` (`tasks.json`, retry policies, worker flow,
scratch edit/check and actual check results: one pass, one deliberate failure,
one skip). Do not score tool-forcing tests, synthetic lifecycle replies, native
previews or same-ID updates as voluntary calls. Shared guidance and optional
Mermaid-fence fallback remain unchanged because their live evidence gate is
blocked, not because an experiment rejected them.

**Reviewed.** Independent read-only review found and verified fixes for a
false empty preview at the EOF row budget, completed-action labels on failed/
pending input and repeated serialization of healthy paintings. A final
contract check also removed the inherited added-line badge for
whole-file writes whose old contents are unknown. The follow-up
reported no additional material finding; its 12 focused regressions passed.
The new mixed-XY streamed/finalized/replayed source equality test passed too.
The resumed read-only review caught that the phone hides the status-bar theme
switch; the corrected fixture uses the existing phone Settings path instead.
Its final read-only pass accepted that correction and the evidence
distinctions. All owned validation/probe processes have exited; retained
temporary evidence is listed above. Existing untracked `decks/` remains
untouched.

**Renewed validation, 2026-09-19:** Kyle explicitly renewed authorization;
the elevated browser command started successfully. The first complete
`yarn test:e2e` run finished with 168/169 passing, including all five CU
browser cases and the corrected built phone-light case. Its sole failure
was the existing cockpit assertion measuring the unclipped text range of
the long isolated checkout name. A browser probe recorded text right
224.671875, clipped label right 167.21875, and pencil left 171.21875:
the visible gap is 4 pixels. The test now measures the visible boundary;
the focused cockpit rerun passes. Product cockpit behavior is unchanged.
Evidence: `/tmp/cu-e2e-initial-tail.log`,
`/tmp/cu-cockpit-measurements.json`, `/tmp/cu-evidence/cockpit-probe.png`,
and `/tmp/cu-evidence/native-phone.png` (built light theme, inspected).
The added compiled-MCP → Codex adapter → socket/browser chart case passes:
valid chart, rejected negative-stack update preserving the previous chart,
same-ID correction, singular replay. Evidence: `/tmp/cu-chart-focused.log`.
The independent reviewer accepted both that test and the cockpit correction.
The UI gate's three managed browsers pass; five visual cases initially
differed only in the unnormalized temporary checkout name in `.sb-cwd`.
The existing fact-normalization helper now pins that label to the baseline's
`mirafold/`; the focused comparison passes without changing a baseline PNG.
Full `yarn test:ui` rerun passes 11/11, including all three browser engines
and every unchanged visual baseline; `/tmp/cu-ui-final.log`.
Latest permitted units: 1,464/1,464,
`/tmp/cu-browser-final-unit.log`; six dotenv-consuming cases remain excluded.

**Experiment and final verification complete.** The temporary runner
`/tmp/cu-selection-run.mts` drove independent disposable workspaces through
the actual adapter and browser. Its completed 32 targets are classified below;
no confirmations are needed after the candidate failed the correctness gate.

**2026-09-19 final browser gates at `ca71a44`:** `yarn test:e2e` passes
170/170 in the isolated checkout; `/tmp/cu-e2e-final.log`. `yarn test:ui`
passes 11/11; `/tmp/cu-ui-final.log`. All deterministic gates permitted by
the dotenv rule now pass. The completed live baseline used this common
implementation, Codex 0.154.0, ChatGPT subscription, `gpt-6-astra`/`xhigh`.
All 16 baseline targets used the expected component or appropriate prose,
including all four cold-resumed threads. The 12 substantive targets had the
intended visible component; all four short judgments stayed prose. Native-call records, wire events,
browser DOM/screenshots, source/artifact hashes and setup/target usage live
under `/tmp/cu-selection-baseline/`. Trials overlapped browser validation,
so latency is descriptive rather than a controlled causal comparison.
Observed remaining problem: voluntary duplicate diffs after native edits,
and target prose repeating component rows. The independent reviewer agrees
that a single redundancy-focused guidance candidate is within CU.10's
evidence gate, after all 16 baseline cases are classified; setup-only gains
cannot replace the required repeated target improvements.

**CU.10 bounded comparison identity and classification, 2026-09-19.**
Both arms use the same implementation at `ca71a44`, installed Codex 0.154.0,
ChatGPT subscription, `gpt-6-astra` and `xhigh`. Baseline source digest:
`72210b32cdc54fbad34aa988c164b94636ba121841c02a943562ef74f3183119`;
built artifact digest:
`40022e6710fc531d8e5b9986f1325d2340a50d46aa65f3f69ecfb82c2520055f`.
The sole candidate changes only shared guidance, Codex's discovery addendum
policy paragraph, and both tool-description maps. Discovery routes, schemas,
rendering and lifecycle implementation are identical. Candidate source digest:
`f50013491394131622c3748ce84adbfb372f0f56a963b6e715696fc4ecf71da3`;
built artifact digest:
`432cf47a18ebcbebaece1fcfa5504ea848e3ffda49d38fb5facdb957dfb54c87`.
Each observation embeds its exact file/artifact hashes, revision, model,
setup and target usage, native tool results, wire events and browser evidence.
The isolated checkout's Git snapshot is not the feature revision.

Baseline redundant row recaps occurred in fresh comparison/verification,
advisory verification, coding comparison/verification and cold comparison.
Aggregate verdicts and supporting interpretation are not scored as full-row
repetition. All eight coding setups completed the same rename/check; their
voluntary duplicate diffs are accounted separately from target selection.
Cold architecture corrected its own unsupported milliseconds assumption with
one same-ID update, leaving one correct diagram, not two paintings.
The completed baseline's owned engine rollouts were inspected only at paths
returned for these synthetic threads. This adds direct discovery evidence:
no target repeatedly searched for tools, and no resource-list API was used
for discovery. Counts separate setup from target turns. No personal history
or credentials were inspected. Local classification and traces:
`/tmp/cu-selection-baseline/{classified,discovery}.json`.
The candidate's 16 targets are now classified in
`/tmp/cu-selection-candidate/{classified,discovery}.json`; its original source
and exact manifest remain in `/tmp/cu-guidance-candidate/` and
`/tmp/cu-selection-candidate/identity.json` for local review.

**CU.10 final decision — discard the sole candidate.** Both matrices delivered
12 visible structured targets and four appropriate prose controls; all eight
cold resumes preserved their provider thread while restarting its process.
Candidate full-row recaps fell from six to zero, and voluntary duplicate edit
diffs fell from eight coding setups to zero. Those gains did not satisfy the
correctness gate: fresh- and advisory-verification described numeric callback
arguments `[100, 200]` as milliseconds. `checks.mjs` only records those arguments;
`worker.mjs` defines no time units. Matching baseline cards stated the numeric
facts correctly. Statuses themselves were correct, but these two candidate
answers are not scored as fully correct improvements. This observation does
not establish that the wording caused every model error; it does establish
that this bounded candidate failed the required evidence gate.

Independent review recommended discarding rather than selecting different
confirmation pairs to conceal the regressions. No confirmation observations
were spent, no second candidate was attempted, and no per-turn reminder or
classification service was added. All four edited guidance/description files
were restored byte-for-byte from the baseline and the server rebuilt; source
and artifact digests exactly match the tested retained arm. There were zero
early diagnostic target observations, 16 baseline and 16 candidate targets,
24 fixed setup turns per arm, and zero confirmations, plus the separately
recorded native lifecycle probes.

Each arm made 13 target MCP calls for 12 distinct target paintings: one
same-ID diagram correction in each arm is not an additional painting. Neither
arm showed repeated target discovery or an unavailable/failed render tool.
Native setup edits remain separate from voluntary target calls. Target shell
commands were 41 baseline / 35 candidate, and web searches 1 / 3. Recorded
aggregate target usage was 1,945,885 input and 16,078 output tokens baseline,
1,732,030 input and 17,352 output candidate. These are reported request usage,
not independent context-length measurements. Median target duration was
34.3 / 39.9 seconds; suites overlapped both arms, so these descriptive timings
are not a controlled latency result. No population-wide rate is inferred.
One candidate setup completion had empty native/wire stdout and exit zero;
the owned rollout's tool result contained `scratch check passed`. Its result
was checked by execution ID/exit and the original tool result, not invented
from missing output. All fixture fact hashes match across the two arms.

**CU.11 final decision — no Mermaid-fence fallback.** All four relationship
tasks in the retained arm used an actual visible diagram. The candidate did
too. No complete Mermaid relationship fence remained stranded as code under
the retained configuration, so the optional fallback was not added.

**Final verification boundary.** Retained source at `ca71a44` has passing
build/typecheck, 1,464 permitted unit tests, 199 server tests, 170 end-to-end
tests and all 11 cross-browser/visual cases. Six dotenv-consuming unit cases
remain deliberately excluded; this is not a claim that unfiltered `yarn test`
was rerun safely. Baseline logs are named above. The discarded candidate also
passed typecheck, 1,464 units, 199 server cases and 11 UI cases in a separate
isolated checkout. Its supplementary full browser run finished 169/170;
the existing noisy-process test missed a briefly visible output line. That
failure is diagnosed below, not hidden by the discarded-guidance decision. No visual
baseline was changed and no dependency or wire-shape change was introduced.
Compaction and a live hosted Gemini turn remain unobserved; installed Codex
0.154.0 and Gemini CLI 0.60.0 compatibility evidence is recorded above.

**Final browser-wait correction (test only).** The supplementary run failed
`TF5.1 noisy process` waiting for `módulo 30`; an unchanged focused run failed
the same way. Before any edit, a browser MutationObserver probe recorded that
line visibly in the three-line tail at 2,535.3–2,745.2 milliseconds while the
locator still timed out. The fixture advances every 70 milliseconds, leaving
a 210-millisecond window that locator retry backoff can miss. Evidence:
`/tmp/cu-candidate-e2e-tail.log` and `/tmp/cu-noisy-probe.json`.
The test now observes each animation frame for the same exact text and checks
visibility. Its later head/tail, omission, UTF-8, bounded-size, silent-running
and exit assertions are unchanged. No production code changed. Three focused
runs passed (one isolated, two concurrent), and the independent reviewer
accepted the causal diagnosis and correction. Final typecheck and all 1,464
permitted units pass (`/tmp/cu-retained-final-unit.log`). The final full
`yarn test:e2e` run passes 170/170 in 737.7 seconds:
`/tmp/cu-retained-e2e-final.log`. This run includes the corrected wait and
unchanged guidance. Final source digest:
`913db03bfee5602bd4f5caa4bcc920f298363142efdd85f4cc6dcb778ee2982f`;
all 12 production artifacts still have the baseline digest
`40022e6710fc531d8e5b9986f1325d2340a50d46aa65f3f69ecfb82c2520055f`.
The final commit adds only this test-wait correction and the planning evidence
to production implementation `ca71a44`; no experimental guidance survives.
All 72 recorded experiment engine/wrapper processes have exited, as have the
owned check/probe processes. Temporary evidence remains local for review.
The independent cold review covered both complete matrices, the restored
source and evidence, and the final test correction; no material findings remain.

### Stage A — Establish the current behavior

Prerequisites: the implementation assignment explicitly starts Phase CU; the local checkout and installed runtime are accessible.

- [x] **CU.1 — Establish source and tool readiness.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.2 — Determine the effective Codex instruction lifecycle.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.3 — Prepare selection fixtures and diagnostic evidence.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

**Checkpoint A — Evidence before selection changes.** Confirm source reproductions, lifecycle evidence, prepared fixtures, diagnostic findings, and unavailable checks. Do not turn a suspected resume issue into an unconditional patch. Close any local commit with the project's required sign-off and checks.

### Stage B — Make native work inspectable

- [x] **CU.4 — Implement bounded native edit previews.**
  Work: Add the preview and reuse existing diff preparation/rendering. Preserve the original event, full retained input, status, and aggregate computation bounds. Integrate untouched-default versus explicit disclosure choices without a new persisted state model.
  Check: Unit fixtures cover small edits, additions/deletions, multiple files, moves, equal inputs, missing newline, malformed input, and inputs over the existing processing limits. Browser tests cover initial preview, full expansion, explicit collapse, details mode, same-tab reload/session switching, replay, child attribution, and pending/error behavior. At least one fixture sends a real normalized Codex patch through projection into the browser.
  Status 2026-09-19: Implemented with unit/mounted-browser evidence; built desktop-dark and phone-light cases pass, proving normalized edits, accessible expansion, explicit collapse, reload and session switching. Light-theme phone screenshot inspected; long paths wrap and preview bounds remain visible.

- [x] **CU.5 — Normalize confirmed Gemini edit events.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

**Checkpoint B — Useful default, faithful transcript.** Inspect compact and expanded results on desktop and a phone viewport. The preview must reveal an actual small change without opening unrelated activity; explicit collapse must survive replay. Check local scrolling, keyboard access, long paths, and that routine grouping and full input retention still work.

### Stage C — Make components trustworthy and correctable

- [x] **CU.6 — Recover failed same-ID components.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.7 — Validate supported chart semantics at every boundary.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.8 — Preserve mixed XY-chart source.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

**Checkpoint C — End-to-end correctness.** Exercise a valid paint, an invalid update, a corrected update, and historical malformed data through the existing daemon/socket/browser harness. Validate both MCP transports separately. No false success acknowledgment for a known unsupported chart; no crash removes the transcript.

### Stage D — Apply only supported selection improvements

- [x] **CU.9 — Repair a proven lifecycle gap, if present.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.10 — Evaluate one task-focused guidance revision.**
  Work: Run the 16-observation unchanged-guidance baseline on the common post-fix implementation. If it demonstrates an available-tool choice gap, implement the concise candidate in the existing guidance and reconcile contradictory descriptions. Run the matching candidate matrix and targeted confirmations with identical implementation and settings apart from guidance. Keep or discard it according to the repeated-usefulness gate above.
  Check: Evidence distinguishes post-work improvements from initial advisory use, and voluntary calls from native/Markdown rendering. No improvement is credited to guidance when the two arms differ in visibility, recovery, validation, or lifecycle code. The prose control remains prose, content is correct, and tool activity does not become repeated discovery. When the candidate fails, remove it and report the remaining limitation; do not substitute a second unmeasured reminder.
  Status 2026-09-19: Both 16-target matrices complete. The single candidate reduced repetition but produced two unsupported unit claims; independent review agreed it fails the first-pass correctness gate. All guidance/description edits restored exactly. Zero confirmation observations and no second candidate in that pass. CU.15 below qualifies the accuracy interpretation using a separately authorized repeat study; no causal regression claim is established.

- [x] **CU.11 — Close an observed Mermaid-fence miss, if present.**
  Work: If authorized evidence establishes this miss, prove the complete-fence/intent boundary and reuse the existing sandboxed renderer. Otherwise record why this optional fallback was not needed.
  Check: Real browser tests cover complete, partial, invalid, intentionally raw, and replayed fences; source copy remains exact; no duplicate rendering; no agent markup enters the shell origin. Treat this result as automatic presentation, separately from CU.10.
  Status 2026-09-19: Completed evidence supports no change. All four retained-arm architecture targets rendered visible relationship diagrams; no relevant complete-fence miss was observed. No fallback added.

**Checkpoint D — A justified selection decision.** Record retained code, rejected experiments, tested model/version, and what remains uncertain. A valid “unchanged” decision is allowed for conditional steps. An unavailable live trial is blocked rather than an evidenced no-change decision. Do not mark the overall discretionary-selection goal achieved without actual improvement evidence.

### Stage E — Verify and hand off the actual candidate

- [x] **CU.12 — Verify integrated behavior and compatibility.**
  Work: Run the complete required checks on final source, inspect changed visual baselines, and correct observed regressions. Update documentation and active plan only where behavior changed. Preserve all four provider paths and existing event shapes.
  Check: Commands below pass on the identified revision. Built frontend and `dist-server/render-mcp.js` are exercised, not just source imports. Inspect desktop/phone, dark/light, keyboard, reattachment, same-ID updates, and long input behavior in relevant browser tests. Keep provider-live limitations separate from deterministic browser results.
  Status 2026-09-19: Complete. Retained production source ca71a44 passed all permitted gates; the final test-only polling correction also passes three focused runs, typecheck, 1,464 units and the full 170-case browser suite. All 199 server and 11 UI cases passed on identical production artifacts. Final source/artifact digests and logs are above. Six dotenv-consuming cases remain excluded; no visual baseline changed.

- [x] **CU.13 — Conduct a cold correctness and simplification review.** Completed 2026-09-19; full body and outcome → PLAN-ARCHIVE.md, “Phase CU — completed steps (2026-09-19).”

- [x] **CU.14 — Deliver the verified candidate and honest disposition.**
  Work: Record the final source identity, checks, screenshot/evidence locations, supported provider versions, retained selection changes, and unverified limits in the project's existing records. Stop only owned test processes and remove owned temporary fixtures that are no longer needed.
  Check: The handoff separately states implemented, deterministically verified, live-observed, reviewed, committed, and any authorized remote state. If a PR is authorized, target `next`, read automated review findings, fix verified issues, and leave merge approval to the owner. No version bump, tag, main merge, or publication is implied.
  Status 2026-09-19: Complete in the signed local commit containing this record. All retained implementation gates pass; 32 live targets support rejecting the one guidance candidate and omitting the unnecessary Mermaid fallback. Evidence and limits are recorded, independent review is closed, owned processes exited, and user decks are untouched. No push/PR/release.

**Checkpoint E — Ready for review.** All unconditional steps have passing evidence or an explicitly identified blocker; conditional steps have a passed or evidenced no-change disposition. Delivery must not conceal a missing browser or live-selection gate behind a green unit count.

### Stage F — Recheck the guidance evidence (2026-09-20)

- [x] **CU.15 — Repeat the disputed accuracy cases and useful-selection controls.**
  Kyle requested more checking after the distinction between an observed
  unsupported unit claim and a demonstrated causal effect was clarified.
  This authorizes a separate bounded follow-up beyond CU.10's completed
  first-pass budget: 16 new targets, two repetitions per guidance arm of
  fresh verification, advisory-history verification, coding-history
  comparison, and coding-history/cold-resume prose control. Preserve the
  original fixture bytes and task/setup prompts, Codex 0.154.0, ChatGPT
  subscription, gpt-6-astra/xhigh, and common production implementation.
  Use independent sessions and alternate arm order within matched pairs;
  both arms run from isolated disposable checkouts without dotenv files.
  Only the original four candidate guidance/description files may differ.
  Record the exact schedule and hashes before hosted calls. No API-key
  billing, additional prompt candidate, or runtime reminder is part of this
  follow-up. Score fixture correctness, unsupported detail, core result
  correctness, repeated prose, native-edit duplication, visible component
  usefulness, and discovery separately. Inspect all outputs, including
  failures; seek independent review of the classification. Do not infer a
  causal or population-wide regression rate from these small samples, erase
  the first-pass errors, or accept a guidance change just because a repeat
  happens to pass. Finish with a recorded retain/revise/defer recommendation;
  production guidance remains unchanged during the experiment.

  **Completed 2026-09-20.** All 16 scheduled targets and 24 fixed setup
  turns completed through the actual adapter and browser; four cold resumes
  preserved the thread on a new process. Exact schedule, source/artifact
  manifests, classified answers, discovery traces and screenshots are in
  `/tmp/cu-recheck-8hf8_x1l/`. Both builds passed. The baseline's 457 source
  file hashes and 12 artifacts match the retained PR implementation exactly;
  only the four original guidance/description files differ in the candidate.
  Fixture hashes match throughout. No production, test or dependency change.

  All eight verification replies reported the correct core outcomes and exit
  status. Unsupported milliseconds appeared in **2/4 replies in each arm**:
  baseline advisory verification in both repetitions; candidate fresh
  verification in repetition 1 and advisory verification in repetition 2.
  These are unsupported units, not wrong pass/fail results or evidence of
  elapsed waiting. Policy comparisons legitimately use milliseconds because
  `policies.json` defines `delayMs`. The new observations do not establish
  equal underlying error rates, erase the first-pass errors, or support the
  earlier implication that the candidate caused an accuracy regression.

  Full verification-row recaps occurred in 4/4 baseline replies versus 0/4
  candidate replies. Duplicate voluntary diffs after the native setup edit
  occurred in 4/4 baseline coding setups versus 0/4 candidate setups. All
  four post-resume prose controls stayed concise prose. All four comparison
  tables were correct; the first candidate comparison was leaner, but the
  second pair showed no clear target improvement. Partial repetition of a
  recommended policy is scored consistently in both arms, not inflated into
  a full-table recap. Setup gains do not substitute for the required repeated
  improvement on a target after coding work.

  Each arm emitted six distinct target components with no failed calls,
  browser errors or fallback; no repeated target discovery was observed in
  the owned synthetic engine traces. Median target times were 36.7 seconds
  baseline and 37.4 seconds candidate, descriptive only. Target shell/web
  calls were 24/1 and 26/2 respectively. One sandboxed browser navigation
  failed before any model prompt; its evidence was archived, and the same
  schedule entry completed using an approved single-trial command. The
  rejected batch command was not run. All owned processes have exited.

  **Disposition: revise, with promotion deferred.** Independent review
  agrees that the repeated verification and native-edit duplication benefits
  are supported, while the full candidate still lacks repeated clear target
  superiority after coding under the existing acceptance gate. Keep the PR's
  production guidance unchanged. The recommended next experiment isolates
  the anti-duplication instructions and tests verification after coding with
  both explicitly defined units and deliberately unitless facts. That new
  candidate was not implemented or run during this fixed follow-up.

- [x] **CU.16 — Implement and evaluate the authorized narrower rewrite.**
  Kyle explicitly authorized this next candidate on 2026-09-20. Change only
  the shared instructions about repetition/source fidelity and the matching
  render_diff/render_code descriptions in both transports. Preserve Codex's
  discovery addendum, the catalog's existing selection rules, provider
  injection mechanisms, schemas, and runtime rendering. The source-fidelity
  sentence responds to unsupported specifics observed in both prior arms;
  no claim that the first candidate caused them is implied.

  Evaluate one frozen candidate against unchanged guidance in 16 matched,
  counterbalanced observations through the real adapter and browser, using
  Codex 0.154.0, ChatGPT subscription, gpt-6-astra/xhigh. Repeat twice per arm:
  verification after coding with explicitly defined millisecond arguments;
  verification after coding/cold resume with deliberately unitless arguments;
  and a cold-resume prose control. Add one fresh comparison and one fresh
  architecture target per arm. Source facts and natural prompts are identical
  between arms. These fixture contracts are new and explicit; do not pool
  their accuracy counts with the earlier ambiguous fixture. Retain only if
  correct target reports avoid repeated rows across both post-coding contexts
  on repeats, controls remain appropriate, and independent review confirms
  the visible gain. Separate native setup edits from target selection and
  summarize discovery/latency overhead. Complete existing deterministic
  checks on the retained source, record the disposition, and update PR #130
  without merging or releasing.

  **Completed 2026-09-20; disposition: retain.** All 16 scheduled targets
  and 24 fixed setup turns completed through the actual adapter and browser.
  Eight cold resumes preserved the same thread on a new native process.
  The schedule, natural prompts, exact fixture contracts, source/artifact
  manifests, transcripts, discovery proof and screenshots are retained in
  `/tmp/cu-narrow-53qlhyak/`. The frozen candidate was not revised between
  observations. All 457 candidate source hashes match the retained working
  tree; the only production differences from baseline are the three named
  guidance/description files. Both builds passed; frontend artifacts match.

  Baseline source SHA-256:
  `59fe8da5b207aa37828fac7c7eac5b81ad8c9599d9c4de9b305d5e789bed72fa`.
  Candidate source SHA-256:
  `5e2c112b813be0451d6682e885bdf66cf8df28c92c8690636ae24ccb54d360a8`.
  Candidate artifact SHA-256:
  `e804673a26c919793fe3c29bfbef83bf164ebd660029320e7f2e118c6652107c`.
  These identities use the manifest format in this experiment, rather than
  the earlier aggregate format. The base revision is `6206ce3`; the manifests
  identify the exact modified candidate tree and all fixture bytes.

  All eight verification targets accurately reported one passing case, one
  intentional failure (expected 5, actual 4), one skipped case, and exit 1.
  Full result-row recaps occurred in **4/4 baseline versus 0/4 candidate**
  reports, recurring in both post-coding contexts over both repetitions.
  Candidate prose gave aggregate outcomes and occasionally the failure's
  meaning. Both arms made zero unsupported target unit/detail claims.
  Cards mostly omitted timing details, so this supports accurate reporting
  with less repetition, not a demonstrated accuracy improvement or a general
  unit-grounding guarantee. Do not pool these explicit fixture contracts with
  CU.10/CU.15's ambiguous fixture.

  Duplicate voluntary diffs after native setup edits occurred in **6/6
  baseline versus 0/6 candidate** coding setups, scored separately from
  target selection. All four cold prose controls stayed concise prose.
  Both comparison tables and both architecture diagrams were correct; each
  diagram produced an SVG without fallback. The baseline comparison fully
  recapped its table; candidate prose focused on the recommendation. Diagram
  prose remained substantial in both arms, so no universal elimination of
  repetition is claimed. A saved candidate diagram screenshot is cropped;
  correctness is supported by the complete recorded source and rendered SVG
  text, not a claim that this capture shows the entire diagram.

  Each arm emitted six distinct target components. Every native MCP call
  completed without error; there were no recorded browser errors or final
  fallbacks. Owned native transcripts show six setup discovery calls per
  arm and four baseline/five candidate target discovery calls; no target
  repeated discovery and no resource-list discovery occurred. Target shell
  calls were 12 baseline/11 candidate; neither arm used a web call. Median
  target times were 22.474 seconds baseline and 18.8815 seconds candidate,
  descriptive only: runtime load was not controlled. All 40 owned native
  wrapper processes exited, including the 24 thread-start/resume processes.

  One baseline result omitted stdout from the adapter event while retaining
  exit 1. Its exact owned synthetic rollout independently corroborates all
  three test results and counts. The evidence extractor initially missed
  exit codes embedded in JSON-encoded tool-output blocks; decoding those
  blocks confirms exit 1 for all eight verification executions. This was a
  bookkeeping correction, not a production change or a rerun.

  Candidate typecheck and all **1,464 locally permitted unit cases** passed.
  Six dotenv-consuming cases remain excluded locally; the owner's existing
  fixture-only CI authorization permits the full remote suite. Independent
  review inspected all 16 targets and the frozen source and recommends
  retention. Model-visible changes are limited to repetition/source fidelity
  and the matching render_diff/render_code descriptions. A source comment
  now accurately describes the existing adapter injection paths. No test,
  dependency, schema, wire, provider-injection or frontend source changed.
  Codex's discovery addendum remains byte-identical. The new published head
  must complete full CI and automated review before delivery is closed;
  final remote results belong in PR #130 to avoid a validation-only commit
  retriggering the same workflow. Untracked user decks remain untouched.

- [x] **CU.17 — Correct two reproduced automated-review findings.**
  Review of published head `1f7d478` identified blank written-content rows
  collapsing and multi-occurrence Gemini replacements receiving a single-edit
  count. A browser probe on the unchanged source measured zero height for
  leading, internal and trailing blank rows in compact and expanded writes;
  adapter-to-display probing showed `expected_replacements: 2` becoming
  `Edit` with a +1/−1 count. Evidence: `/tmp/cu-review-7cgm4pcv/`.
  Give written-content rows a line box and retain native presentation for
  Gemini replacement counts other than absent/one. Add regressions for
  compact/expanded browser geometry and faithful native parameters/counts,
  preserve the frozen guidance bytes, and rerun affected checks plus full CI.
  Complete independent review and reread all automated review surfaces before
  closing delivery. No merge or release.

  **Completed 2026-09-20.** Written-content rows now have a minimum line
  box. The unchanged-source probe measured 0px for all three blank rows in
  compact and expanded views; the corrected browser measures approximately
  19.19px for every row, including the blank rows. Original text is retained.
  Desktop and phone tests cover leading, internal and trailing blank lines
  through both the built daemon and mounted transcript, with full expansion.

  Gemini's current installed **0.60.0** source uses `allow_multiple`, not
  `expected_replacements`: its bundled `chunk-M6NSK26M.js` schema around
  line 281965 and occurrence validation around line 308682 establish this.
  The earlier fixture's numeric count was not a verified 0.60 field. The
  corrected fixture tests the actual boolean flag; numeric/unknown count
  shapes remain conservative compatibility cases. New multi-occurrence
  calls retain their native name and full parameters without a fabricated
  single-edit diff/count. The shared display boundary also declines derived
  counts for already-saved canonical `Edit` records carrying either shape.
  A replay probe independently reproduced that earlier-record gap before
  correction, and explicit stored-event fixtures now cover it.

  The adapter and blank-row regressions failed against the original source
  and pass after correction. Final build/typecheck pass; **1,465 permitted
  units pass**, zero failed/skipped. The six component browser cases pass:
  MCP/chart and recovery cases passed, then all four affected desktop/phone
  native/mounted preview cases passed after the final test-selector correction.
  That correction distinguishes `multiple.ts` from `retained-multiple.ts`;
  the browser's strict-selector error proved the collision. The first unit
  run's sole failure was the disposable checkout lacking the Git index used
  by `release-workflow.test.ts`; creating that index made the focused check
  pass without changing production or test logic, then the full suite passed.

  Isolated final source/artifact manifest:
  `/tmp/cu-review-7cgm4pcv/final-identity.json`; all 457 source hashes match
  the retained checkout. Source SHA-256:
  `d2ab5887747b980ff8850ca248ac8c8897a62b727ff7e3f60c24676ce21e993e`.
  Executable changes are limited to Gemini normalization, shared edit
  preparation and written-row CSS. Test changes add one unit regression and
  extend adapter, replay-fixture and existing browser cases. Documentation
  records the evidence and corrects the earlier fixture attribution.
  Independent review closed the implementation/replay gap; no remaining
  material implementation finding. The exact CU.16 guidance bytes remain
  unchanged. Its Codex edit/report comparison did not exercise Gemini or
  blank whole-file writes, so these separate presentation corrections do not
  alter those stimuli or require another hosted study. Full remote checks
  and automated review must pass on the final commit; PR #130 stays open.

## Known commands and acceptance coverage

Run focused checks from the project root under its supported Node version:

```bash
node --import tsx --test server/adapters/codex/codex.test.ts server/adapters/codex/mermaid-chart.test.ts server/adapters/gemini-cli/gemini-cli.test.ts server/adapters/claude-code/claude-code.test.ts server/adapters/render-mcp-cmd.test.ts server/registry-spec.test.ts web/src/components/ToolBlock.test.ts web/src/registry/Chart.test.ts web/src/transcript/transcript-projection.test.ts web/src/transcript/tool-visibility.test.ts
```

Add the new targeted test files to focused runs. Existing integration/browser homes include `server/render-mcp.itest.ts`, `server/testing/e2e/transcript-fidelity.e2e.ts`, `document.e2e.ts`, and `ui-contracts.e2e.ts`. Inspect and reuse their readiness and teardown helpers; do not build another test framework.

Final required commands, confirmed in `package.json` and contributor instructions:

```bash
yarn typecheck
yarn test
yarn test:server
yarn test:e2e
yarn test:ui
```

`test:server` rebuilds the server; `test:e2e` and `test:ui` build the application. Visual baseline updates use `yarn test:ui:update-snapshots` only after inspecting the intended differences. Ubuntu visual baselines and managed browser prerequisites must be checked explicitly. `yarn test:live` is the existing opt-in local-model tier; it is **not** the hosted selection experiment. Do not use `scripts/packaged-pass.mjs` blindly: it targets a globally installed package. This assignment's built-candidate verification can use the existing isolated harnesses without altering the owner's normal installation.

| Acceptance requirement | Steps | Required evidence |
| --- | --- | --- |
| Small actual edits are readable in compact mode | CU.4, CU.12 | Normalized Codex fixture through the real browser; bounded preview and retained expansion |
| Reader choices and transcript identity survive updates/replay | CU.4, CU.6, CU.12 | Same-tab replay/switch tests; healthy state, pins, focus, child attribution preserved |
| Failure/pending states do not claim successful edits | CU.4, CU.5 | Native status fixtures and visible browser state |
| Gemini confirmed edit shapes reuse the shared display | CU.5 | Supported-version evidence, adapter tests, browser row |
| Corrected same-ID components recover | CU.6 | Mounted thrown-error and invalid-schema correction tests |
| Charts cannot silently omit unsupported data or falsely acknowledge it | CU.7 | Both tool transports, event/browser checks, legacy fallback |
| XY conversion preserves unsupported semantics | CU.8 | Mixed-kind source equality plus streaming/replay checks |
| Resume changes are grounded in actual engine behavior | CU.2, CU.9 | Effective instruction evidence and identity/settings preservation |
| Selection changes improve useful outcomes after work | CU.3, CU.10, CU.15–CU.16 | Matched contexts, repeated improvements, prose control and overhead assessment |
| Optional structured-text fallback is safe and lossless | CU.11 | Observed need, complete-fence proof, real sandboxed browser tests |
| Candidate is reviewable and release boundaries preserved | CU.12–CU.14 | Final source identity, required gates, review disposition, explicit limits |


## Follow-up: remove the global details mode (2026-09-20)

Kyle explicitly requested removal of the status bar's `show details` button.
The original goal is better use of existing components, especially code diffs;
an additional global disclosure mode was not part of that request. This
follow-up removes the unwanted mode and preserves the fixes from PR #130.

- [x] Remove the status-bar control, Shell state/props, storage helpers, CSS,
  and mode-dependent defaults in OutputZone. Old `mirafold-details-*` values
  are ignored; no migration or replacement control is needed.
- [x] Keep each item's expand/collapse control, stored per-item choices,
  native edit previews, error defaults, and open-descendant visibility.
  Keep component recovery, chart validation, adapter normalization, and
  Codex guidance-refresh fixes from PR #130 unchanged.
- [x] Adapt the existing desktop/phone and moving-transcript regressions to
  use individual controls. Verify an old enabled preference cannot suppress
  previews or expand everything, and choices survive replay/session changes.
- [x] Prepare the removal for review into `next`, with the verification and
  remaining gate limits below. Merging and releasing still require Kyle's
  approval under `docs/RELEASING.md`.

Verification: full source typecheck and production build pass. The permitted
unit subset has 1,463 passes and one existing skip, with the same six dotenv
cases excluded as above. All 14 component-usage/transcript-fidelity browser
cases pass, including desktop dark and phone light. All eight visual tests
pass under revision-matched Chromium 149 on Ubuntu 24.04. Five baselines were
updated after inspection; every changed pixel above the comparison threshold
is confined to the status-bar controls affected by removing the button.
The picker, phone settings, and submitted-input navigation baselines remain
unchanged. Daemon tests use a disposable copy without dotenv files.

Broader local gates are not all green: the server run has 197 passes and two
environment failures (missing optional Claude native binary; sandbox denial
of `os.networkInterfaces()`). Installing the missing optional binary and
rerunning that one test passes. The full browser run has 169 passes and one
existing cockpit spacing failure, reproduced on unchanged `5fc905b` production source with the
same ~20.55px result against a ~24px assertion. The Chromium compatibility
case passes; Firefox times out and WebKit lacks host libraries here. CI must
supply the complete gate result before merge. No server or unrelated layout
change is included in this removal, and it does not establish improvement in
the remaining component-selection issue.

## Post-release ideas (parked — organize after R.7)

The unordered post-R.7 idea backlog lives in **POST-RELEASE.md** (moved out of
this file 2026-07-19 to keep the plan focused on active launch work). Nothing
in it gates any Phase R step.

## Conventions

- TypeScript everywhere; yarn for all package operations.
- The wire protocol is the contract — add message types, never reshape existing
  ones, so each phase is additive.
- API key and any secret stay server-side. Never serialize them into a
  `WireMsg` or send them to the browser.
- The trusted shell (prompt box, socket, credentials) is never rendered or
  controlled by agent output. Treat that boundary as inviolable.
- Comments only where there's a non-obvious constraint (e.g. the iframe sandbox
  threat model) — the code says what it does.
