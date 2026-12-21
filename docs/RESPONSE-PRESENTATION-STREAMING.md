# Reducing repeated Markdown work during streaming

The comparison here isolates the renderer change. Both sides have the six-level
styling. The earlier [controlled study](RESPONSE-PRESENTATION-CONTROLLED.md)
compared the styling build with `next`. Neither those results nor the small
local samples below certify the new build against `next`.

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
driver used four fresh browser pairs per condition, one per combination of
page creation and measurement order, one warmup per side, then fifty measured
updates and one separate completion. Each condition has 200 streaming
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
