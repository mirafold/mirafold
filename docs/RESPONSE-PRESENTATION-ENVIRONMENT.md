# Response presentation — measurement environment investigation

December 20, 2026. Follow-up to the
[hardening record](RESPONSE-PRESENTATION-HARDENING.md), starting at `c2afa65`.
Kyle requested the next investigation needed to establish a trustworthy
comparison. Product code and dependencies remain unchanged in this pass.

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
the 100-pair workflow has a 90-minute limit to accommodate all three blocks
when comparison mode is explicitly selected. The artifact's hosted
retention is one day, with durable measurement records retained separately.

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

The next investigation is a declared 100-pair control-only study,
without automatic baseline/candidate comparisons. The hosted controls took
214 seconds at 1× and 229 seconds at 4× for twenty measured pairs plus three
warmups. Linear scaling to 100 measured pairs plus three warmups projects
958 and 1,026 seconds respectively, plus runner queueing, setup, and analysis. Those are
runtime projections, not a guarantee that 100 pairs will establish precision.
The existing workflow now defaults to calibration alone, records that no
comparison was requested, and cannot report streaming acceptance from a
successful control. The full comparison mode retains surrounding controls.
The larger study will run once at each rate; every result will be retained.
If it is still imprecise, investigate the variation and measurement design
instead of repeating the same study until it passes. These changes do not
modify product code or relax any acceptance threshold.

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
