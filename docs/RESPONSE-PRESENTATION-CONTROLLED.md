# Response presentation — independent controlled comparisons

December 21, 2026. Baseline `dd66015a2ca5b2f4280ade932bb20d13c1048cdd`.
This record covers the original styling build through `2c4ba8d`. Its
production assets remained the same throughout these measurements.
The later streaming Markdown optimization changes the program and needs
its own evidence. These results describe the earlier build only.

**Eight of twelve workload and speed combinations support the streaming
budget. Full performance acceptance remains open.** Three comparisons were
skipped because identical builds varied too much. The throttled long-response
comparison passed the numerical checks but missed the precision requirement.
Completion latency remains separately diagnostic.

[Full functional CI on `de9abd8`](https://github.com/mirafold/mirafold/actions/runs/50722757920)
passes 1,532 unit, 199 integration, 177 browser and eleven cross-browser/visual
cases, plus agent compatibility and automated review. The subsequent
archive-method wording correction changes one generated explanation only;
historical/current CLI checks, exact numerical equality checks, fresh cold
review and the required isolated typecheck pass.

## Method and limits

Each measured pair launches a fresh browser and two pages, warms each build
three times, then measures fifty streaming updates and one separate completion.
Creation and measurement orders are balanced independently across four cells.
Uncertainty resamples whole pairs within those cells, preserving all updates
and matching the two builds. Exact assets, process identities and full traces
are retained. The method and its earlier corrections are documented in the
[environment investigation](RESPONSE-PRESENTATION-ENVIRONMENT.md).

The original limits remain: candidate-minus-baseline median, p95 and p99
differences and their upper 95% uncertainty bounds must stay at or below
3ms; the largest separately calculated per-batch median increase must stay
at or below 5ms. First/last mutation-frame counts are checked through their
maximum, not just percentiles. Both surrounding identical-build controls
must also pass in both directions, with intervals inside [-3,+3]ms.

The timing metric is the union of recorded elapsed main-thread scopes inside
each marked update window. It is not literal CPU time. Mutation-frame counts
are browser callback observations, not physical display timestamps. Passing
one workload, CPU rate or runner does not certify another. No failed study is
dropped or pooled into a later favorable one.

## Normal-speed study

[Run 50711366788](https://github.com/mirafold/mirafold/actions/runs/50711366788)
uses frozen measurement source `29c1a2904e0facbf0fd97233b77af28561944631`,
forty independent pairs per block and one runner per workload. Four workloads
completed their own pre-control, baseline/candidate comparison and post-control.
All three blocks pass for each of these four workloads:

| Workload | Median difference | p95 difference | p99 difference | p99 95% interval |
|---|---:|---:|---:|---:|
| Long response | +0.042ms | -0.296ms | +0.472ms | [-0.640,+1.277]ms |
| Conversation history | -0.834ms | +1.888ms | +0.440ms | [-0.324,+1.619]ms |
| Tool activity | -0.826ms | -1.949ms | -5.726ms | [-6.097,-5.325]ms |
| Structured cards | +0.003ms | +0.002ms | -0.305ms | [-1.573,+0.550]ms |

All other required uncertainty bounds pass too. Largest separate-batch median
increases are respectively 2.622, 2.840, 0.064 and 1.035ms. The first three
workloads used Intel Xeon 6975P-C runners; structured cards used Intel Xeon
Platinum 8370C. The cases are kept separate.

Two pre-controls fail precision while passing their directional work/frame
checks. Prose on AMD EPYC 9V45 records p99 difference -2.443ms with interval
[-3.313,-0.638]ms; the reverse upper bound is +3.316ms. Code/table on Intel
Xeon 6973P-C records +0.412ms with interval [-3.347,+3.981]ms. Their A/B and
post-control steps were skipped. These identical-build differences are not
styling regressions and cannot be relabelled as passing comparisons.

The [normal-speed index](response-presentation-controlled-1x-index.json),
[compressed record](response-presentation-controlled-1x-measurements.json.gz)
and [numerical reanalysis](response-presentation-controlled-1x-reanalysis.json)
retain all fourteen measured blocks: 56,000 streaming observations and 1,120
separate completions, plus metadata, identities, analyses, plans, outcomes,
first-content diagnostics and source-file hashes. This includes failed
controls. Archive reanalysis reproduces numerical summaries; acceptance also
requires the original identity, trace and surrounding-control checks.
For controls, this archive command reproduces the forward numerical result;
that result can pass while the symmetric control fails, as it does for prose.
The retained full control report and workflow outcome govern calibration.
All 960 traces / 48,960 windows in the four completed comparisons and their
controls reproduce every timing field and complete saved analysis. The two
failed pre-controls were independently replayed earlier without discrepancy.

## Larger throttled calibration

[Run 50712595331](https://github.com/mirafold/mirafold/actions/runs/50712595331)
uses frozen source `b4e32fb00dc6d560841dfb912521605340078438`, one long-response
4× control and eighty independent pairs. On AMD EPYC 7763, differences are
+0.461/-0.397/+0.502ms, with p99 interval [-2.658,+2.715]ms. Both directional
work/frame checks and precision pass. The failed earlier forty-pair control
remains a separate retained result.

Independent review reproduced all 160 traces / 8,160 windows, all fields of
both directional analyses, and verified eighty unique browser identities,
160 renderer identities and twenty pairs per order cell. Exact candidate
assets match both sides. The outcome explicitly keeps comparison and
completion acceptance false.

The [eighty-pair index](response-presentation-independent-80-index.json),
[compressed record](response-presentation-independent-80-measurements.json.gz)
and [reanalysis](response-presentation-independent-80-reanalysis.json) retain
8,000 streaming observations and 160 separate completions. Original hosted
ZIPs for both studies are copied with verified SHA-256 checksums into the
umbrella project's `.cache/core-response-presentation-evidence/`. This is
local retention outside temporary storage, not an offsite backup.

## Completed 4× comparison

[Run 50722142470](https://github.com/mirafold/mirafold/actions/runs/50722142470)
finished on frozen source `f1572da23bc57ce2c32704a2d7354f8ed0b3ec81`.
Each of the sixteen blocks used eighty independent browser pairs, twenty
per order cell. All five attempted comparisons passed their own controls
with identical builds before and after measurement. No workload was repeated.
The job allowance was 240 minutes. All performance limits stayed in force.

| Workload | Median | p95 | p99 | p99 95% interval | Largest batch median increase | Streaming result |
|---|---:|---:|---:|---:|---:|---|
| Prose | +0.255 | +0.425 | +0.066 | [-0.764,+1.214] | +2.095 | Pass |
| Long response | +0.234 | +0.364 | +0.896 | [-1.949,+3.320] | +4.113 | Precision unresolved |
| Conversation history | -3.672 | -3.896 | -6.568 | [-8.064,-4.648] | -0.420 | Pass |
| Tool activity | -2.262 | -5.137 | -9.587 | [-10.979,-7.909] | -0.207 | Pass |
| Structured cards | +0.137 | -0.332 | -0.114 | [-1.175,+0.947] | +3.445 | Pass |
| Code/table | — | — | — | — | — | Comparison skipped |

All differences are candidate minus baseline in milliseconds. Prose,
long response and tools ran on AMD EPYC 9V74, history and code/table on
Intel Xeon 6975P-C, and cards on AMD EPYC 9V45. Every measured comparison
passed the frame checks and the numerical work limits.

| Worst single streaming update (ms) | Baseline | Candidate |
|---|---:|---:|
| Prose | 35.958 | 74.521 |
| Long response | 91.836 | 92.491 |
| Conversation history | 70.049 | 60.500 |
| Tool activity | 68.883 | 63.861 |
| Structured cards | 42.974 | 43.737 |

**Prose.** The maxima can come from different pairs and updates. The three
slowest candidate observations (74.521, 61.856 and 40.504ms) all occurred
in zero-based pair 50. Its slowest update, index 13, measured 13.369ms on
the matched baseline. The candidate trace shows a 42.915ms FunctionCall
before the observed mutation and 5.805ms of MinorGC afterward. The single slow pair
does not establish why those events occurred. All observations were kept.
The largest increase in the median at any update position was 2.095ms.

**Code/table.** The identical-build check passed both directional work and
frame checks. Its p99 difference was -0.212ms, but the forward interval
[-8.573,+6.021]ms and reverse interval [-5.960,+8.638]ms both exceeded
the allowed ±3ms. The workflow skipped the comparison and final control.
Neither side in this measurement ran the baseline.

**Long response.** The p99 upper bound exceeded the 3ms limit by 0.320ms.
The median and p95 intervals were [-0.140,+0.508]ms and [-0.632,+1.356]ms.
The largest separate-batch median increase was at zero-based update 14
(41.129ms to 45.242ms), inside the 5ms limit. The 40 slowest of 4,000
updates on each side included 13 instances of update 42 on the baseline and
21 on the candidate. The same position appeared 21 times on each side of
the preceding identical-build control and 15 and 14 times in the following
control. On both sides of the comparison, the largest recorded complete
scope in all 40 slowest updates was a JavaScript FunctionCall. That scope
includes nested work. Its duration alone cannot identify a styling cost.
No measured result here justifies a production optimization.

**Completion.** Each side has only eighty observations per comparison.
Long-response completion differences were +1.079/+3.592/+0.603ms at
median/p95/p99. The p95 corresponds to the fourth slowest observation on
each side and p99 to the maximum. The p95 difference warrants attention.
These observations cannot certify a 1,000-sample tail budget. They remain
separate from streaming and from every other workload and control.

The [4× index](response-presentation-controlled-4x-index.json),
[compressed measurements](response-presentation-controlled-4x-measurements.json.gz)
and [numerical reanalysis](response-presentation-controlled-4x-reanalysis.json)
preserve 128,000 streaming observations, 2,560 separate completions and all
six outcomes. The six original ZIPs in the local evidence cache total
382,673,379 bytes. Each matches the size and SHA-256 digest published by
GitHub. The compressed record includes the original analyses, pair identities,
plans, driver summaries and checksums for each block's source files.
Use the saved two-direction analyses for control decisions. The archive
command reproduces the forward statistics only.

**Trace verification.** On `1d46a6f`, the analyzer accepted a copy of the
normal-speed history comparison with all measured trace files omitted.
It checked the metadata flag without reading the files. The corrected
analyzer rejects the same input and replays the retained traces one at a
time, including the last completion on both sides. The new regression test
failed on the old analyzer and passes on the corrected one. Replaying all
2,560 traces and 130,560 timing windows from the 4× ZIPs reproduced all
sixteen original analysis files byte for byte, including both failed results.
Mutation-frame counts are the page observer's recorded values. They cannot
be reconstructed from these traces. Numerical reanalysis of the compressed
archive separately reproduced all sixteen forward analyses.

Independent review also reproduced a trace with 51 differently labelled
windows over the same millisecond of work. Individual marker checks allowed
that interval to count 51 times. The shared timing reader now checks that
each window begins at or after the previous end, including completion.
Across the study's 128,000 transitions, the smallest recorded gap was
597 microseconds. The analyzer also rejects a whole batch moving to a
different thread even when its internal markers agree. All 522,240 markers
belong to the expected renderer and one thread per trace.
Independent review verified the six ZIP digests, 3,952
block file hashes, packed samples, reports and slowest-update observations.

## Local diagnostics for the two skipped normal-speed comparisons

Two separate twenty-pair local diagnostics completed the declared prose/code-table
A/B observations without claiming acceptance. Prose streaming differences
are -0.070/-0.468/-0.614ms, with intervals [-0.366,+0.212], [-1.629,+0.847]
and [-2.487,+0.637]ms. Its forty traces and 2,040 windows reproduce exactly.

Prose completion has one candidate outlier: pair 12, batch 50, total 16.859ms
versus a next-largest candidate completion of 7.547ms. The retained trace
contains 8.697ms of unioned garbage-collection scopes, 8.592ms of which
uniquely extends the total beyond other scopes. Collection occurs after the
observed completion mutation. No other completion window contains recorded
garbage collection. This identifies work within the outlier; it does not
establish why collection occurred or a presentation-induced allocation
regression. The observation stays in the dataset. No corrective product
change is justified by it.

Code/table streaming differences are -1.654/-2.877/-5.355ms, with intervals
[-2.273,-1.024], [-4.702,-1.185] and [-11.850,+2.337]ms. Its largest separate
batch median increase is 4.477ms. No recorded numerical, uncertainty-upper-bound
or frame check fails; the p99 interval includes zero, so it does not establish
a confirmed p99 improvement. Completion differences are -0.335/+0.219/+0.219ms.
Independent review reproduced all forty traces / 2,040 windows, exact assets,
twenty browser identities, forty renderer identities and five pairs per cell.
Both local cases have streaming mutation-frame counts 1/1 and completion
counts 0/0. No local timing collection or repeat remains scheduled.

The [local diagnostic index](response-presentation-local-diagnostic-index.json),
[compressed record](response-presentation-local-diagnostic-measurements.json.gz)
and [reanalysis](response-presentation-local-diagnostic-reanalysis.json) retain
all 4,000 streaming observations, eighty completions, identities, metadata,
plans, source hashes and the prose completion diagnosis. Both original trace
ZIPs are retained in the same local evidence cache. The failed hosted controls
remain failed; these diagnostics do not provide calibrated acceptance.
