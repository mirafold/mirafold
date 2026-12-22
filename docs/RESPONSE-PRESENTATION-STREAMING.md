# Reducing repeated Markdown work during streaming

The [follow-up](RESPONSE-PRESENTATION-FOLLOWUP.md) covers the three
previously skipped streaming cases and the separate completion study.
All twelve streaming conditions now have passing comparisons on these
production assets. The completion budget remains unmet.

The [controlled comparison](#controlled-comparison-with-the-original-base)
supports the streaming budget in nine of twelve conditions. The local
diagnostics below isolate the renderer change with the same six-level
styling on both sides. The [earlier study](RESPONSE-PRESENTATION-CONTROLLED.md)
covered the styling build before this optimization.

## What was repeated

On `2c4ba8d`, React memoization skips settled rows, but every text change in
the growing row makes ReactMarkdown parse all its text and create another
syntax highlighter. A code block that arrived in the first update can be
highlighted fifty times over fifty updates.

An isolated Chrome probe counted the source lengths passed to the actual
parser, highlighter initializations and top-level code blocks passed to the
highlighter. The probe used temporary instrumented production builds with
one warmup and one measured sequence for each fixture. Counters exclude
setup. For example, the long response already has 13,800 characters when
the fifty updates begin. The numbers below are counts, independent of the
elapsed-time measurements on the uninstrumented builds.

| Workload | Final length | Parser input before → after | Highlighter setups before → after |
|---|---:|---:|---:|
| Long response | 19,058 | 823,255 → 5,808 | 50 → 0 |
| Code and tables | 12,431 | 316,606 → 12,431 | 50 → 0 |
| Prose | 5,258 | 133,255 → 5,808 | 50 → 0 |

Code and tables required one highlighter initialization in warmup. During
warmup 50 code blocks reached the new highlighter, down from 1,275. During
measurement 49 reached it because the first was still reusable. The measured
sequences each made fifty parser calls. A separate counter saw no parser call
after the final `turn_end` marker on the optimized build.

## Scope and correctness

[The implementation](../web/src/transcript/streaming-markdown.ts) reuses
the parsed prefix only at a blank line after a top-level paragraph, heading
or table. It checks the complete prefix and restores line and offset
coordinates for all newly parsed nodes. It keeps one prefix and the preceding
render's top-level code tokens per transcript. A token hit requires the same
child index, language and exact code text. Unknown languages retain their
diagnostics. Session changes discard the caches.

A reference definition added later can turn earlier text into a link.
Potential definitions, footnotes, carriage returns and byte order marks
therefore take the full parser path. Above 65,536 UTF-16 code units neither
cache is used. A single long unbroken paragraph can still require a full
parse. The existing conversion to HTML nodes, URL policy and React components
still process the full document. Scheduling, styling, copy and workspace
navigation use their existing paths.

During review a heap probe showed that V8 substrings could retain previous
drafts. Detaching the newly parsed suffix reduced the observed retained heap
growth after 512 appends of 100 characters from 13,710,136 to 680,264 bytes
in a forced-collection Node probe. This single observation is specific to the
probe. Oversized input uses a fresh highlighter because some grammars retain
delimiter text.

The parser and tree types come from `unified` and `@types/mdast` respectively.
Both are type-only imports of existing packages in the Markdown dependency
tree. Declaring them directly added no installed packages, no runtime imports
and no lockfile change. The isolated Yarn audit reported zero advisories.
Including the renderer code increased the main JavaScript bundle by 1,582
bytes, or 564 bytes with `gzip -9n`. The stylesheet hash is identical.

All 150 rendered streaming states matched the original HTML in a server-side
comparison. A separate deterministic probe matched the full Markdown tree
including positions on 5,600 growing inputs. Automated tests cover late
references, unsafe URLs, interrupted syntax, oversized input, token reuse,
diagnostics, selection, focus, code copy and mounted node identity.

## Local browser measurements

Chrome 159.0.8154.112 on Linux, Intel Core i5-8350U. The production browser
driver used four fresh browser instances per condition, each with one page
per build. Each instance covered a different combination of page creation
and measurement order. Each page had one warmup, fifty measured updates
and one separate completion. Each condition has 200 streaming
observations and four completions per build. Times are milliseconds of
recorded main-thread work inside update windows. They do not measure network
or model time. The 4× setting is Chrome CPU throttling.

The tables use candidate minus baseline for differences. The last two columns
show the largest increase among the fifty separate update medians and the
difference in median completion work. The project uses the element at index
`floor(n × p)` with zero-based indexing and a cap at the last element. With
four observations the median is the third smallest. Such a small diagnostic
cannot establish the tail of the completion distribution.

### Intermediate build before memory and diagnostic safeguards

| Case | Median before → after | p95 change | p99 before → after | Worst batch change | Completion change |
|---|---:|---:|---:|---:|---:|
| Long response 1× | 23.672 → 8.119 | -22.003 | 49.380 → 25.345 | -1.952 | +9.436 |
| Code and tables 1× | 28.487 → 16.302 | -14.410 | 54.131 → 40.750 | +13.144 | +2.821 |
| Prose 1× | 19.014 → 11.733 | -12.024 | 31.350 → 17.066 | -1.654 | +7.992 |
| Long response 4× | 61.369 → 18.815 | -60.812 | 96.142 → 39.065 | -30.788 | +1.060 |
| Code and tables 4× | 81.499 → 39.142 | -93.996 | 191.835 → 63.403 | -15.394 | +1.846 |
| Prose 4× | 24.689 → 15.054 | -19.407 | 43.439 → 22.684 | +0.891 | +1.125 |

The 29th code/table update at 1× exceeded the 5 ms per-update limit. Its
four optimized times were 10.531, 34.652, 11.964 and 34.018 ms. The two slow
observations both had the candidate page created second. The traces show long
JavaScript calls before the document changed. They cannot establish what
caused the difference. All six median completion differences were positive.
These measurements are retained separately from the final build.

### Final build

| Case | Median before → after | p95 change | p99 before → after | Worst batch change | Completion change |
|---|---:|---:|---:|---:|---:|
| Long response 1× | 30.267 → 15.269 | -27.433 | 48.145 → 19.491 | -3.736 | +12.337 |
| Code and tables 1× | 33.751 → 23.624 | -14.946 | 57.685 → 40.826 | +7.208 | +4.449 |
| Prose 1× | 20.056 → 12.770 | -11.684 | 31.695 → 17.192 | -2.135 | +6.115 |
| Long response 4× | 59.931 → 17.855 | -59.466 | 103.637 → 24.384 | -29.246 | -2.627 |
| Code and tables 4× | 76.724 → 37.062 | -83.567 | 190.488 → 62.161 | -6.602 | -3.328 |
| Prose 4× | 25.410 → 14.929 | -17.112 | 41.350 → 22.084 | -2.383 | +1.482 |

Median, p95 and p99 streaming work fell in all six local comparisons. In
both runs, the browser counted exactly one `requestAnimationFrame` callback
before the first and last observed mutations of each streaming update.
This count does not imply a 16.7 ms limit on elapsed time.
The 29th code/table update at 1× changed by +4.301 ms. The 21st was now
the largest increase at +7.208 ms. Its baseline median was 23.633 ms and its
optimized median 30.841 ms. That exceeds the 5 ms target in this diagnostic.

Normal-speed completion work rose in all three cases. The long response
went from 7.582 to 19.919 ms. Its first observed completion mutation also
took longer, from 2.888 to 7.969 ms at the median. The trace includes
longer JavaScript, layout and paint activity. The instrumented build did
not reparse the Markdown on completion. At 4× the direction varies.
The observations do not establish a cause or certify completion latency.

Both local runs have complete traces. Replaying all 96 traces reproduced
4,800 streaming and 96 completion timing records. Browser-observed mutation
frames are separate. Local archives `local-rpp9-intermediate.zip` and
`local-rpp9-final.zip` are retained with checksums outside the repository.
The JavaScript assets are `index-XSfjm0RV.js` (baseline `2c4ba8d`),
`index-DCe7l9ST.js` (intermediate) and `index-BeuvVcP6.js` (final).
All three use the same stylesheet and dependency lock.

The [Phase RP plan](../PLAN.md) keeps the separate comparison with the
original `next` base. That comparison requires an identical-build control
before and after each measurement. Local times do not transfer between
machines, and a faster overall median cannot clear a slower individual batch.

## Controlled comparison with the original base

[Run 50925430324](https://github.com/mirafold/mirafold/actions/runs/50925430324)
measured the full draft at `35669ef` against `next` at `dd66015`.
The candidate JavaScript and CSS hashes match the final local build.
The hosted browser was Chrome 158.0.8127.88. Each of twelve jobs had its
own runner. Each measurement block used forty fresh browser instances with
two pages each, three warmups per side and fifty streaming updates per side.
Page creation order and measurement order were balanced independently.
The uncertainty analysis resampled whole pairs within each combination of orders.

**Nine of twelve conditions support the streaming budget.** All nine that
reached comparison passed the original work, frame and uncertainty checks
and both surrounding identical-build checks. Work per update fell at the
median, p95 and p99 in each comparison. Times are milliseconds. Differences
are draft minus base. The worst batch column uses the largest difference
between the two medians for any one update.

| Condition | Median before → after | p95 change | p99 change | 95% interval for p99 change | Worst batch change | Completion median change |
|---|---:|---:|---:|---:|---:|---:|
| Code and tables 1× | 16.163 → 8.085 | -15.449 | -26.519 | [-28.964, -24.924] | -1.859 | +0.307 |
| Conversation history 1× | 9.768 → 6.763 | -2.155 | -5.892 | [-7.281, -5.192] | -1.767 | -0.083 |
| Long response 1× | 9.278 → 3.652 | -10.292 | -13.156 | [-14.499, -9.890] | -4.272 | +0.237 |
| Structured cards 1× | 4.413 → 2.640 | -2.480 | -2.703 | [-2.880, -2.496] | +0.063 | +0.067 |
| Prose 1× | 3.570 → 2.386 | -1.640 | -1.910 | [-2.051, -1.606] | -0.268 | +0.014 |
| Long response 4× | 56.191 → 13.420 | -57.024 | -79.438 | [-81.457, -76.494] | -33.925 | +0.931 |
| Structured cards 4× | 17.929 → 11.136 | -10.335 | -11.182 | [-11.837, -10.656] | -0.691 | +0.095 |
| Prose 4× | 23.713 → 15.646 | -11.982 | -14.008 | [-15.024, -12.404] | -2.025 | +0.658 |
| Tool activity 4× | 22.869 → 18.078 | -6.622 | -11.356 | [-14.054, -9.021] | -3.191 | -1.758 |

Three initial controls failed the precision check on identical copies of
the draft. Their work and frame checks passed in both directions. Their
p99 intervals extended outside the required range of −3 to +3 ms.

| Condition | Identical-build p99 difference | 95% interval |
|---|---:|---:|
| Tool activity 1× | -0.079 | [-3.013, +0.394] |
| Code and tables 4× | +1.655 | [-1.060, +6.871] |
| Conversation history 4× | -1.522 | [-4.545, +1.413] |

These jobs skipped their comparisons. The workflow therefore failed overall.
A previous result for the same workload with different assets cannot fill
these gaps. No repeat or pooling was performed. The hosted code/table 1×
comparison passed against `next`. The local 1× code/table increase against
the earlier styled build remains a separate observation on another machine.

**Completion remains uncertified.** Each comparison has only forty completion
observations per side. The 4× long-response completion median rose from
15.560 to 16.491 ms. Its p95 difference was +2.737 ms, and its p99 difference
was +3.437 ms (19.370 to 22.807 ms). With forty observations, p99 selects
the maximum. This exceeds 3 ms in the recorded sample and cannot resolve
a 1,000-observation tail requirement. The local and hosted comparisons
have different baselines and do not isolate a cause for completion variation.

### Retained evidence

The normal-speed archive contains 64,000 streaming observations and 1,280
completions. The 4× archive contains 56,000 and 1,120 respectively. These
counts include every measured control, including the failures. All twelve
full trace ZIPs are retained locally with verified GitHub sizes and checksums.
Replaying the 2,400 measured Chrome traces locally reproduced all thirty
analysis reports byte for byte, including the three failed controls.

| Rate | Index and outcomes | Measurements | Numerical reproduction |
|---|---|---|---|
| 1× | [Index](response-presentation-streaming-1x-index.json) | [Compressed archive](response-presentation-streaming-1x-measurements.json.gz) | [Report](response-presentation-streaming-1x-reanalysis.json) |
| 4× | [Index](response-presentation-streaming-4x-index.json) | [Compressed archive](response-presentation-streaming-4x-measurements.json.gz) | [Report](response-presentation-streaming-4x-reanalysis.json) |

The compact archives include both directions of the controls, pair records,
per-update measurements, source hashes and original outcomes. The numerical
reproduction reports cover the forward direction only. A forward numerical
pass alone cannot establish control precision.

[Functional CI](https://github.com/mirafold/mirafold/actions/runs/50925402983)
passed 1,538 unit, 199 integration, 178 browser and 11 cross-browser and
visual cases. [Agent compatibility](https://github.com/mirafold/mirafold/actions/runs/50925402930)
passed seven cases. PR #136 remains a draft.
