# Response presentation — measurement environment investigation

December 20, 2026. Follow-up to the
[hardening record](RESPONSE-PRESENTATION-HARDENING.md), starting at `c2afa65`.
Kyle requested the next investigation needed to establish a trustworthy
comparison. Product code and dependencies remain unchanged in this pass.

The initial results below use timing version 1. Subsequent inspection found
omitted renderer work; the version 2 correction is documented at the end.
Historical totals are preserved and do not certify performance acceptance.
The later hundred-pair study also exposed fixed browser-instance assignment
as a sampling limitation. The current independent-pair design is documented
below; neither the old totals nor their corrected fixed-page results certify
the feature.

## Declared method

The original 3ms median/p95/p99 budget, 5ms separate-batch median alert,
sample requirements, and frame checks remain intact. Before comparing
different builds, an identical-build control must pass those checks in both
directions. Its whole-run 95% uncertainty intervals must also stay inside
[-3ms, +3ms] in both directions. An unchanged build appearing substantially
faster is measurement variation too.

The initial blocks used the existing production-browser driver, three warmups,
twenty matched pairs, and fifty streaming updates per run. All measured
traces are retained. Completion is recorded separately and remains
diagnostic; this investigation does not certify its tail latency.

No failing block is dropped or rerun to obtain a pass. Results from different
machines are not pooled. A control validates only its own workload, CPU rate,
and measurement period. A comparison needs its own numerical and uncertainty
checks as well as passing controls before and after it.

## Quieter local control

At 23:09 UTC, reported one-minute host load was 0.77, compared with 13.49 during the
earlier diagnostic. Before collection it was 1.11 and after collection 2.29
on the same eight-logical-CPU Intel i5-8350U machine. CPU pressure's 60-second
average was 0.00% before and 0.44% after. These are environment observations,
not an attribution of the measured variation. No system settings were
changed. No other builds, suites, screenshots, statistical analysis, or
reviewer work ran during collection; brief status polls checked progress.

The exact same candidate assets were used on both sides at 4× slowdown,
giving 2,000 streaming observations and 40 separate completions:

| Statistic | Candidate minus baseline | 95% whole-run interval |
|---|---:|---:|
| Median | +0.201ms | [-2.036, +2.477]ms |
| p95 | +6.961ms | [-22.540, +25.519]ms |
| p99 | +8.555ms | [-41.417, +53.371]ms |

The largest separate-batch median difference was +13.013ms forward and
+12.642ms in reverse. Every recorded first/last mutation-frame count was
one. **Calibration failed.** Lower host load alone did not establish
three-millisecond precision, so no baseline/candidate comparison followed
on that setup.

The largest totals cluster in particular runs. At side 0/run 14/batch 30,
the largest React scheduler callback records 189.915ms elapsed and
179.063ms thread duration, versus 79.036/79.031ms for the matched other side.
At side 1/run 3/batch 38 the corresponding values are 168.859/152.671ms,
versus 52.015/52.011ms. The latter trace has a 3.767ms MinorGC event; that
event alone does not explain the increase. These observations do not
establish a product cause or justify attributing the spikes entirely to
time outside thread execution.

Chrome's documented CPU slowdown mechanism periodically interrupts the main
thread. Its behavior and limitations are useful context, not proof of the
cause of these observations. See
[Chrome's explanation](https://developer.chrome.com/blog/devtools-grounded-real-world).
No elapsed-time requirement was replaced with a thread-clock requirement.

## Separate runner experiment

The repository is public. The opt-in workflow uses standard Ubuntu 24.04
GitHub Actions runners. Each rate gets a fresh runner; a fresh virtual
machine does not guarantee quiet underlying hardware, so calibration is
still required. See [GitHub's runner description](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners).

The bounded first experiment is long response at 1× and 4×:

1. Freeze and verify explicit baseline/head commits, avoiding an implicit
   synthetic merge checkout. Copy isolated builds with all dotenv variants
   and `decks/` excluded. Verify identical dependency locks and finish both
   builds before timing. Use the same Chrome binary for both sides.
2. Measure candidate/candidate at the selected rate and check control
   precision in both directions.
3. Only if the first control passes, measure baseline/candidate and then
   another candidate/candidate control on the same runner.
4. Require both surrounding controls and the comparison itself to pass.
   A skipped comparison is explicitly “not measured,” never a pass.

The workflow runs on an explicit `presentation-performance` PR label event
for a branch in this repository, or a manual dispatch with a full baseline
SHA. Ordinary source/documentation pushes do not rerun the experiment.
Permissions are read-only; actions are commit-pinned; artifacts are retained
even after failure. The original twenty-pair jobs had a 45-minute limit;
the historical 100-pair workflow had a 90-minute limit. The current forty-pair
workflow has a 180-minute limit because each measured pair launches fresh
browser processes and warms both pages separately. The artifact's hosted
retention is one day, with durable measurement records retained separately.
The current workflow also accepts `presentation-comparison-1x` and
`presentation-comparison-4x` label events for an explicit comparison at one
rate, retaining its own before/after controls. This permits progressing at
an established rate without rerunning the other rate. These explicit label
events support the unmerged feature branch. Comparison mode covers all six
existing workloads, each with its own matched controls; a long-response
calibration is not substituted for another workload's controls.
The ordinary `presentation-performance` label now
requests calibration only, at both rates.

Run [50696746957](https://github.com/mirafold/mirafold/actions/runs/50696746957)
uses baseline `dd66015a2ca5b2f4280ade932bb20d13c1048cdd` and candidate
`0779ec359ed88c22092d32c1322dac3e83d8fe13`. Both controls completed on
four-logical-CPU AMD EPYC 9V45 runners with Chrome 158.0.8127.88 and Linux
7.0.0-1020-azure. The local control used Chrome 159.0.8154.112; these
environments differ in more than host load and are kept separate.

| Runner rate | Median difference | p95 difference | p99 difference | p99 95% interval |
|---|---:|---:|---:|---:|
| 1× | -0.037ms | +0.415ms | +2.132ms | [-4.608, +6.940]ms |
| 4× | -0.557ms | -1.284ms | -1.006ms | [-7.994, +3.939]ms |

Both directional original work gates and both frame gates pass for each
control. The largest separate-batch median differences are 2.744/2.238ms
forward/reverse at 1× and 3.853/4.026ms at 4×. All mutation-frame counts
are one. However, both p99 intervals exceed the precision requirement; the
4× p95 interval [-5.258,+1.834]ms does too. **Both calibrations fail.**

The workflow therefore skips baseline/candidate and post-comparison blocks
and records “comparison not measured: control or setup insufficient.” Its
failed status represents failed calibration, not a measured product
regression or an infrastructure crash. There is no remote styling comparison
to classify as a pass. Each completed control retains 2,000 streaming
observations and 40 completions.

## Evidence and stopping point

[The index](response-presentation-environment-index.json) and
[compressed record](response-presentation-environment-measurements.json.gz)
retain all 6,000 new streaming observations and 120 separate completions,
their metadata, declared plans, both-direction analyses, and workflow outcomes.
Downloaded artifact ZIP hashes match GitHub's recorded hashes. Candidate
JavaScript/CSS hashes also match the local assets on both hosted runners.
Full traces and the original ZIPs remain under
`/tmp/mirafold-response-presentation/artifacts/quiet-investigation`.

Recompute the numerical summaries with the repository's archive analyzer:

```sh
yarn tsx scripts/analyze-response-presentation.ts --index docs/response-presentation-environment-index.json
```

This command verifies each retained point estimate; it does not substitute
for symmetric calibration. The archived `controlAnalysis` records preserve
the full `analyzePresentationControl` results and `passed: false` for every
control. The [saved numerical reanalysis](response-presentation-environment-reanalysis.json)
is retained separately.

Two environment hypotheses were tested: that lower local load alone would
establish precision, and that twenty pairs on a fresh hosted runner would
establish it. Neither did. Collection was paused, but applying Kyle's
debugging stopping rule to calibration experiments was too broad; this was
acknowledged to him, and he explicitly requested continuation. No production change is
justified by these controls; the original three numerical failures, two
additional precision questions, rare-frame observation, and completion
acceptance remain open.

The next investigation was a declared 100-pair control-only study,
without automatic baseline/candidate comparisons. The hosted controls took
214 seconds at 1× and 229 seconds at 4× for twenty measured pairs plus three
warmups. Linear scaling to 100 measured pairs plus three warmups projects
958 and 1,026 seconds respectively, plus runner queueing, setup, and analysis. Those are
runtime projections, not a guarantee that 100 pairs will establish precision.
The existing workflow now defaults to calibration alone, records that no
comparison was requested, and cannot report streaming acceptance from a
successful control. The full comparison mode retains surrounding controls.
The larger study ran once at each rate; every result is retained below.
Its outcome directed investigation of the measurement design rather than
repetition until a pass. No product code or acceptance threshold changed.

## Tooling verification

The new `analyzePresentationControl` helper checks both directions and
uncertainty; `scripts/analyze-response-presentation-run.ts` validates one
completed run's metadata and samples before classifying it. Identical-build
controls require identical recorded asset hashes. Existing archived point
analysis and the browser driver are unchanged.

Independent review found that removing the reverse-direction work gate
escaped the first test version: a repeated 6ms difference at one batch
position can leave global quantiles unchanged. The repaired test covers
both first and last batch positions and fails with that guard removed.
The mutation was restored, and all eleven timing/analysis tests pass.
The actual local control is rejected by the new CLI with exit status 2.
Workflow YAML and all eight shell blocks parse; typecheck passes.

Independent source review and automated review found no remaining blocking
issue. [Full CI on `0779ec3`](https://github.com/mirafold/mirafold/actions/runs/50694545258)
passes 1,523 unit, 199 integration, 177 browser, and 11 cross-browser/visual
cases, plus typecheck, builds, package-consumer checks, and notices.
Agent compatibility also passes. Those functional results do not establish
performance acceptance. PR #136 remains draft.

## Timing version 2: count all recorded renderer work

Cold review inspected all eighty traces from the two hosted twenty-pair
controls. The old event-name whitelist omitted garbage collection,
`FireAnimationFrame`, `TimerFire`, and `HitTest` outside already-counted
callbacks. In 4× side 0/run 15/batch 5, the original total is 35.073ms;
including garbage collection gives 58.033ms, and including all recorded
complete scopes gives 61.740ms. Nested scopes are unioned, never summed.
No inspected complete scope represented idle waiting; asynchronous spans
use different event phases. This establishes an accounting defect, not the
cause of the original presentation failures.

Version 2 clips and unions every positive-duration `X` event on the marker's
exact process and thread. It validates unique instantaneous markers, their
thread identity, and ordering. The durations are elapsed occupied-scope
time, not literal CPU time. The historical `script` column is the residual
after style/layout/paint and therefore includes JavaScript, garbage
collection, dispatch, and hit testing.

The new recalculation CLI requires all traces and exact reproduction of
every legacy timing field before deriving corrected samples. It records
source-file hashes, preserves mutation-frame counts, and writes a new
directory. It refuses existing output and missing traces. The run-analysis
CLI refuses version 1 totals. Warmup first-content measurements cannot be
recalculated because their traces were not retained. Older original runs
without full trace sets remain historical; no result is silently replaced.

All thirteen timing/analysis tests pass. Independent review confirmed that
restoring the whitelist, dropping legacy-total validation, allowing duplicate
markers, or allowing markers on different threads makes the tests fail.
Eighty actual hosted traces reproduce all prior fields exactly and yield
the same corrected samples under the stricter validation.

The two twenty-pair controls still fail after correction. At 1× the
median/p95/p99 differences are -0.048/+0.608/+3.302ms and the p99 interval is
[-2.094,+8.627]ms. At 4× they are -0.523/-1.892/-4.403ms, with p99 interval
[-9.181,+1.652]ms. Both directions remain required; an apparent improvement
of an identical build is still variation.

A separate local CPU profile used one measured long-response run per build
after three warmups at 1×. It is diagnostic and does not enter any acceptance
calculation. A source-map build matches the candidate program exactly apart
from the map comment. Its samples identify Markdown tokenization and parsing
as the main JavaScript cost; this identifies an investigation target, not a
demonstrated styling regression or a justification for a speculative change.

Functional CI on `6c05b14` passes 1,523 unit, 199 integration, 177 browser,
and 11 cross-browser/visual cases. Local full-unit attempts in the initial
scratch copy each reported 1,517 passes and three failures: missing Git
metadata, linked dependencies excluded from the inventory, and the omitted
off-limits environment example. The two executable failures pass unchanged
in a scratch copy with Git metadata and physical dependencies (six focused
tests). The environment-example test was not supplied its prohibited file.
These local setup failures were not repaired by changing product code.

## Completed hundred-pair study and fixed-instance limitation

Run [50702291547](https://github.com/mirafold/mirafold/actions/runs/50702291547)
recorded 20,000 new streaming observations and 400 separate completions.
Both sides used identical candidate assets. The 1× runner used an AMD EPYC
9V74 and the 4× runner an AMD EPYC 7763; results are not pooled. Both used
Chrome 158.0.8127.88. All traces were retained and recalculated with version 2.

| Rate | Median difference | p95 difference | p99 difference | p99 95% interval |
|---|---:|---:|---:|---:|
| 1× | +0.154ms | -0.223ms | -0.756ms | [-1.410,-0.081]ms |
| 4× | +11.189ms | +22.507ms | +23.550ms | [+20.108,+27.359]ms |

The 1× fixed-pair calculations meet the numerical, frame and uncertainty
limits in both directions. The 4× calculations fail. All mutation-frame
counts are one. These calculations describe their particular persistent
browser/page pairs; they do not establish acceptance. At 4×, all one hundred
paired run-median differences are positive, ranging from 5.576 to 15.413ms
despite identical builds. This proves sustained side-associated variation;
it does not identify JIT compilation, throttling or another underlying cause.

The old driver kept each build assigned to one persistent page/context
throughout a block. Repeating measurements inside that pair cannot estimate
variation between independently launched browser instances. Surrounding
controls used different instances, so a numerically passing control did not
establish an unbiased comparison pair. The initial interpretation of the
normal-speed control as sufficient calibration was therefore corrected.
Run [50705108616](https://github.com/mirafold/mirafold/actions/runs/50705108616)
was canceled during all six pre-controls. Every A/B and post-control step was
skipped. Its partial traces remain evidence; no comparison was accepted.

## Independent browser pairs

The replacement uses forty independently launched browser pairs per block,
with three warmups per build inside each pair and fifty measured updates per
build. A single seeded shuffle contains ten of each creation-first ×
measurement-first combination. Warmup order alternates and follows the
balanced measurement-order assignment. Browser process and trace renderer
identities are saved for every pair. Fresh launches do not guarantee quiet
host conditions; calibration remains required.

Uncertainty is calculated by drawing ten complete pairs with replacement
within each of the four order cells, using the same pair draw for both
builds and retaining every update. Each draw recomputes pooled quantiles;
cell quantiles are never averaged. Acceptance refuses the legacy fixed-page
design, incomplete or unbalanced assignments, a schedule differing from its
declared seed, reused browser identities, or missing full-trace retention.
The 3ms/5ms, sample-count and frame requirements remain unchanged.

A four-pair local diagnostic verified four distinct browser processes and
eight renderer identities matching all eight saved traces. Its five updates
per run cannot establish timing acceptance. Nineteen focused tests now cover
timing, sampling, analysis and partial page setup. Independent review exposed
and prompted tests for missing within-cell resampling, absent trace retention,
an unshuffled schedule, and cleanup failures. Page setup now stops its daemon
even when context creation or another cleanup operation fails, preserving the
original setup error and any cleanup errors.
The reviewer then deliberately disabled resampling, separated the two builds'
pair draws, removed trace retention and seeded-schedule guards, skipped daemon
cleanup, and dropped the original setup error. Each regression fails the
repaired suite; restoring the source restores nineteen passes. A second
four-pair smoke after the cleanup extraction also passes lifecycle/content
checks, and typecheck passes. Neither smoke is timing acceptance evidence.

The next declared study is one forty-pair long-response control at each rate
on fresh hosted runners. Previous runtimes project approximately 25/33
minutes of timed runs before fresh-launch/setup overhead. This is a runtime
projection, not a guarantee of precision. Only calibrated conditions can
proceed to comparisons with their own surrounding controls. Product source,
dependencies and visual behavior are unchanged during this investigation.

## Durable continuation evidence

The [calibration index](response-presentation-calibration-index.json),
[compressed record](response-presentation-calibration-measurements.json.gz)
and [numerical reanalysis](response-presentation-calibration-reanalysis.json)
retain the original hundred-pair measurements, all 24,000 corrected streaming
observations and 480 completions from the twenty/hundred-pair hosted studies,
source-file hashes, both CPU profiles and the canceled-job artifact manifests.
These counts overlap earlier records; they are not all new observations.
An independent reviewer verified all 492 source-file hashes, archive and ZIP
digests, profiles, counts, and the absence of measured comparisons in the
canceled artifacts. Reproducing numerical summaries does not validate the old
sampling design; the record explicitly states that acceptance is not established.

Functional CI on `da92d5b` passed 1,525 unit, 199 integration, 177 browser and
11 cross-browser/visual cases. Agent compatibility passed, and automated
review reported no major issues. The new sampling implementation has separate
focused verification and will receive CI on its own commit. PR #136 stays
draft; no merge or production deployment has occurred.

## Diagnostic compatibility follow-up

The forty-pair calibration started in run
[50708132884](https://github.com/mirafold/mirafold/actions/runs/50708132884)
on frozen source `5c6785e`. Automated review subsequently identified an
existing one-run completion E2E invocation rejected by the new unconditional
four-cell rule. An isolated reproduction failed before measurement with
“run count must be a positive multiple of four.” Diagnostic mode now permits
a prefix of a balanced shuffled schedule; acceptance still refuses partial
cells. The existing completion E2E passes unchanged, twenty focused tests
pass, and typecheck passes. This repair does not change the forty-pair
acceptance sampling path, and the hosted study continues without a restart.

## Forty independent pairs: completed results

Both jobs in run `50708132884` completed on separate Intel Xeon 6975P-C
runners, using Chrome 158.0.8127.88 and the exact previously recorded
candidate assets. Each has forty distinct browser identities and eighty
renderer identities matching its eighty traces. All 8,160 measured windows
(including separate completions) reproduce exactly, as do both complete
stratified analyses. Independent evidence review confirmed these checks.

| Rate | Median difference | p95 difference | p99 difference | p99 95% interval | Calibration |
|---|---:|---:|---:|---:|---|
| 1× | -0.010ms | -0.079ms | +0.137ms | [-0.597,+0.872]ms | Pass |
| 4× | -0.054ms | -0.299ms | +0.560ms | [-1.793,+3.337]ms | Precision fails |

Both directional work/frame gates pass at both rates; all mutation-frame
counts are one. The largest separate-batch median increases are 3.466/1.355ms
forward/reverse at 1× and 2.619/2.192ms at 4×. Only the throttled p99 interval
exceeds the unchanged precision requirement. Phase diagnostics retain the
complete dataset: script/residual work has the widest p99 interval,
[-2.121,+2.500]ms; style, layout and paint intervals are narrower. Quantiles
are not additive, and this identical-build control establishes no styling
effect. No product optimization follows from it.

The [independent-pair index](response-presentation-independent-index.json),
[compressed record](response-presentation-independent-measurements.json.gz)
and [reanalysis](response-presentation-independent-reanalysis.json) retain
8,000 streaming observations, 160 separate completions, identities, source
hashes, both directional control analyses, and phase diagnostics. Full trace
ZIPs, including earlier hosted/local diagnostic archives, are preserved in
the umbrella project's `.cache/core-response-presentation-evidence/` with a
checksum manifest. This is local retention outside temporary storage, not
an offsite backup.

Normal-speed comparison run
[50711366788](https://github.com/mirafold/mirafold/actions/runs/50711366788)
uses frozen source `29c1a29`, all six workloads and their own forty-pair
before/after controls. A long-response control does not certify another
workload or runner. Full functional CI on `29c1a29` passes 1,532 unit, 199
integration, 177 browser and 11 cross-browser/visual cases, plus compatibility;
automated review reports no major issues.

One additional, fixed eighty-pair 4× calibration is declared in PLAN.md RP.P4.
Twenty pairs per order cell, all warmups/updates/traces and the original
thresholds remain required. The failed forty-pair result stays separate. A
rough sample-size projection suggests eighty may narrow the observed p99
uncertainty sufficiently; it is not a guarantee. Runtime is projected at
roughly 55 minutes plus queueing. There is no automatic further attempt.
The workflow exposes explicit CPU-rate and 40/80-pair dispatch choices while
ordinary label-triggered studies retain forty pairs. Passing calibration
still requires subsequent comparisons with their own surrounding controls.

The [completed independent-control and comparison record](RESPONSE-PRESENTATION-CONTROLLED.md)
now records the normal-speed outcomes, verified eighty-pair calibration,
retained evidence and separately declared throttled comparison study.
