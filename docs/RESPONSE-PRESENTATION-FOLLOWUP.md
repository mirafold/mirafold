# Response presentation follow-up

**Keep PR #136 in draft.** Two normal-speed completion comparisons exceed
the original 3 ms budget. Five more could not be measured reliably.
All comparisons use the original `next` base `dd66015`. The application
assets are the ones in [the streaming optimization](RESPONSE-PRESENTATION-STREAMING.md).
The follow-up changed test tooling and evidence only.

The [frame and input investigation](RESPONSE-PRESENTATION-INTERACTIONS.md)
revisits the two failures using the retained traces and separate local
browser experiments. The completion decision below still applies.

The reported differences are draft minus base, in milliseconds of recorded
Chrome main-thread work. The timing windows include garbage collection.
The p99 value is the 99th percentile. Its uncertainty interval uses 2,000
resamples of whole browser pairs within four balanced combinations of page
creation and measurement order. Each comparison requires passing controls
on identical copies of the draft before and after it. The original 3 ms
percentile and upper-bound limits, 5 ms maximum increase across separate
position medians and first/last mutation-frame checks all apply.

## Streaming

[Run 50961690973](https://github.com/mirafold/mirafold/actions/runs/50961690973)
measured only the three cases skipped in the original study. On `0bdc141`
each block used 120 fresh browsers with two pages each, three warmups per
side and fifty separately rendered updates. All three comparisons passed
both controls. Together with the [nine previous passes](RESPONSE-PRESENTATION-STREAMING.md#controlled-comparison-with-the-original-base),
the same production assets now have passing streaming evidence for all
twelve conditions. No earlier control failure was discarded or pooled.

| Condition | Median change | p95 change | p99 before → after | p99 change | 95% interval for change at p99 | Result |
|---|---:|---:|---:|---:|---:|---|
| Tool activity 1× | -1.991 | -4.270 | 17.312 → 12.824 | -4.488 | [-5.488, -3.710] | Pass |
| Code and tables 4× | -40.477 | -75.869 | 150.638 → 66.395 | -84.243 | [-87.421, -81.705] | Pass |
| Conversation history 4× | -18.929 | -26.849 | 80.356 → 54.561 | -25.795 | [-27.285, -24.183] | Pass |

The single completion at the end of each full stream remained diagnostic.
At 4×, history recorded a completion p99 change of +9.373 ms, p95 change of
−2.530 ms and median change of −0.758 ms with 120 observations per side.
That work is separate from streaming. The larger completion study below
could not calibrate the history comparison at this speed.

## Completion

[Run 50962862693](https://github.com/mirafold/mirafold/actions/runs/50962862693)
used `d635c0b`. Each block launched forty browsers with two pages each.
Three warmups per side began with a full stream of fifty separate updates.
Each page then completed fifty turns. Each turn delivered the original setup
and first 49 batches in order, waited for the prefix to settle, then traced
the last live update and `turn_end` separately. Every rendering had to match
the full stream's text. This gives 2,000 completions per side per condition
and block, clustered in forty browsers. Prefilling the prefix cannot
reproduce the entire allocation history of fifty individually painted updates.

The analyzer replays both windows, verifies that each renderer and thread
stayed consistent, checks the order across both pages and uses only the
second window for the completion decision. That window starts at `turn_end`
and ends after the live activity indicator disappears and mutations settle.

| Condition | Median change | p95 change | p99 before → after | p99 change | 95% interval for change at p99 | Result |
|---|---:|---:|---:|---:|---:|---|
| Code and tables 1× | +0.260 | +0.601 | 7.925 → 12.386 | +4.461 | [+3.367, +5.607] | Over limit |
| Long response 1× | +0.109 | +0.498 | 5.199 → 8.811 | +3.612 | [+0.054, +4.536] | Over limit |
| Structured cards 1× | +0.039 | -0.183 | 9.729 → 6.283 | -3.446 | [-4.632, -0.533] | Pass |
| Prose 1× | +0.112 | +0.122 | 6.881 → 5.967 | -0.914 | [-6.999, +0.499] | Pass |
| Tool activity 1× | -0.497 | -0.771 | 6.522 → 5.964 | -0.558 | [-0.945, -0.360] | Pass |
| Structured cards 4× | +0.182 | -0.060 | 29.570 → 21.387 | -8.183 | [-10.150, -6.395] | Pass |
| Tool activity 4× | -1.847 | -2.379 | 24.519 → 21.786 | -2.733 | [-7.426, -0.688] | Pass |

All seven measured comparisons passed both surrounding controls and all
frame checks. In code and tables the entire p99 interval exceeds 3 ms.
For long responses the point estimate and upper bound exceed the limit,
but the interval includes increases smaller than 3 ms.

| Skipped comparison | Initial control p99 difference | Forward 95% interval | Reverse 95% interval |
|---|---:|---:|---:|
| Conversation history 1× | -0.582 | [-4.609, +3.739] | [-3.739, +4.609] |
| Code and tables 4× | -1.834 | [-6.566, +3.977] | [-3.844, +6.566] |
| Conversation history 4× | -2.494 | [-5.317, +0.078] | [-0.062, +5.317] |
| Long response 4× | -0.439 | [-3.043, +1.607] | [-1.592, +3.107] |
| Prose 4× | +1.459 | [-1.865, +4.281] | [-4.281, +1.896] |

These five controls failed the ±3 ms precision requirement. In addition,
the reverse long-response control recorded a +12.193 ms median increase on
turn 21. Garbage collection followed indicator removal on 22 of 40 turns at
that position on one page and 13 on the other. Across the five controls,
172 of the 200 slowest completions (twenty per side per condition) included
collection after indicator removal. No comparison with the base took place
in these five cases.

## What the two failures mean

| Diagnostic at normal speed | Code and tables | Long response |
|---|---:|---:|
| p99 from end event to observed indicator removal, base → draft | 3.049 → 2.363 ms | 1.655 → 1.671 ms |
| 95% interval for that p99 change | [−1.513, −0.233] ms | [−0.043, +0.055] ms |
| Slowest twenty completions with collection after removal, base → draft | 4 → 17 | 15 → 20 |
| p99 work in the last live update alone, base → draft | 54.422 → 21.830 ms | 24.002 → 8.299 ms |
| p99 of the sum of both work windows per turn, base → draft | 59.593 → 28.063 ms | 27.650 → 12.480 ms |

Chrome observed the activity indicator disappearing at similar or earlier
times. This measures a DOM mutation, with no direct measurement of the
physical display. Collection occurred after removal in 49 of 2,000 code/table
completions on the draft and 7 of 2,000 on the base. The equivalent counts
for long responses were 111 and 15. The separate last update became
substantially cheaper.
The combined diagnostic sums the two work values **within each turn**
before computing a percentile. It cannot offset a completion failure. All
of the collection time remains in the original results.

A separate local Chrome 159.0.8154.112 allocation probe used the same two production builds
with four fresh browsers per workload, twenty measured turns per side per
browser and the V8 sampling heap profiler at a 4,096-byte interval. The
profiler included objects collected during measurement. Estimated mean
allocation per last live update fell from 11.43 to 2.98 MB for code and
tables and from 7.87 to 0.62 MB for long responses. At completion alone it
changed from 255 to 245 kB and 213 to 216 kB respectively. These are
diagnostic estimates from another machine. They do not establish a common
source of excess allocation or an application change that would reliably
reduce the pauses. No change to rendering or scheduling followed.

## Evidence

The [result record](response-presentation-followup.json) lists each block,
both control directions, percentiles and maxima, intervals, pass criteria,
asset identities, browser and processor, and SHA-256 digests of each
archive and analysis report. All hosted jobs used Chrome 158.0.8127.88.
Fifteen original trace ZIPs are retained in the local evidence cache
alongside the allocation probe and supplemental calculations.

The three streaming jobs recorded 108,000 streaming observations and
2,160 separate completions. The twelve completion jobs recorded 104,000
turns with two timing windows each. These counts include controls. The
original workflow analyzed each measured trace before reporting a result.
Local replay reproduced all 35 hosted analysis reports byte for byte,
including each failure.

[Functional CI on the measurement code](https://github.com/mirafold/mirafold/actions/runs/50962860573)
passed 1,539 unit, 199 integration, 179 browser and 11 cross-browser
and visual cases. [Agent compatibility](https://github.com/mirafold/mirafold/actions/runs/50962860560)
passed seven cases. The current decision is to retain the design and
optimization on the draft branch pending resolution of the completion
budget. No automatic repeat, merge or production deployment is scheduled.
