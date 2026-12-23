# What happens when a response ends

December 22, 2026. [PR #136](https://github.com/mirafold/mirafold/pull/136)
still exceeds the [completion budget](RESPONSE-PRESENTATION-FOLLOWUP.md#completion).
Keep the draft open. A background change reduced the cost of drawing
code and tables locally. It did not consistently improve interactions.
The [full-stream input study](#full-stream-input-on-github-actions)
found smaller typical delays than the local long-response experiment.
The application, thresholds and decisions on the measured builds stand.

## When Chrome presented the completed frame

The [hosted study](https://github.com/mirafold/mirafold/actions/runs/50962862693)
retained normal-speed traces for both failures. Replaying the two comparisons
and their four controls matched all 24,000 completions. Each side of each
block has 2,000 turns in forty independently launched browsers.

| p99 from `turn_end` to presentation | Base | Draft | Change | Exploratory 95% interval for change |
|---|---:|---:|---:|---:|
| Code and tables | 24.357 ms | 26.884 ms | +2.527 ms | [−1.571, +6.062] ms |
| Long response | 20.922 ms | 21.191 ms | +0.269 ms | [−0.019, +0.559] ms |

On the renderer main thread, take the first animation frame ending after
the activity indicator disappears, at or before the first subsequent paint.
Match its [Chrome trace ID](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/frame/animation_frame_timing_monitor.cc#L586-L610)
to a unique presentation timestamp after paint. Chrome reported six baseline
code/table frames one sequence number later, all between 34.735 and 38.148 ms.
Requiring both numbers to match dropped those six slow turns and overstated
the difference at +4.047 ms. The table includes all six. This is browser
feedback on a headless runner. It cannot establish physical display timing.

Intervals use 2,000 draws of paired browsers with replacement within four
page creation and measurement order combinations, using NumPy PCG64 seed
20261222 per block. The code/table controls on identical copies of the
draft differed by +1.975 and −1.239 ms at p99. The first control's interval
reaches +4.184 ms. Presentation cannot resolve a 3 ms difference reliably
here. The original work increases of +4.461 and +3.612 ms still count.

## Where the time went

The turns that took the most work often differed from those with the
latest presentation. The counts below refer to the draft only.

| Among 2,000 draft completions | Code and tables | Long response |
|---|---:|---:|
| Slowest 20 presentations with a recorded GC scope starting before presentation | 3 | 6 |
| Highest 20 work totals with major or minor GC starting before presentation | 17 | 19 |
| Turns in both groups of 20 | 6 | 3 |

GC means garbage collection. The first row includes V8's internal GC scopes
as well as major and minor events. The second uses major and minor events
as in the original work breakdown. Both counts start at `turn_end`.

The number of turns with major or minor collection from the final update
until dispatch of `turn_end` fell from 919 to 466 for code and tables, and
from 186 to 70 for long responses. Between indicator removal and the end
of measurement, the counts rose from 7 to 49 and 15 to 111. This is
consistent with a shift in timing. It cannot identify the same collection
moving between windows.

Splitting the original work intervals at presentation reproduced every
completion total on both sides. In 43 of the 49 affected draft code/table
turns and 103 of 111 long turns, all major and minor collection events ended
before the first measured animation callback after dispatch.
The p99 time to the callback changed by +0.228 and +0.011 ms respectively.
Extra processing can fit before a frame while still competing with input.

## Redrawing code and tables

On local Chrome 159.0.8154.112, switching only the stylesheet changed
the median number of raster tasks from 6 to 21 with either JavaScript
build. These tasks convert painted content into pixels. Layer inspection
showed the old answer animation gave the answer a separate drawing layer.
Toggling that animation in isolation removed or restored the layer.
The draft keeps the intended immediate appearance.

| Browser-only styling test | Median tasks | Median sum of worker durations | Median time to presentation |
|---|---:|---:|---:|
| Draft | 21 | 3.792 ms | 26.514 ms |
| Transcript background matches the page | 6 | 0.970 ms | 25.466 ms |
| `will-change: scroll-position` on the transcript | 6 | 0.978 ms | 29.130 ms |
| Narrow only code blocks | 15 | 3.215 ms | 26.265 ms |

Each variant ran eight times in each of four fresh browsers. The worker
durations can overlap. They cover renderer raster tasks starting between
indicator removal and presentation, with extra graphics tracing enabled.
An opaque background gave the scrolling transcript a shared drawing layer
and improved median presentation in each browser. The scroll hint created
75 layers before completion, compared with 10 for the background. Narrowing
code introduced 444 px of horizontal overflow. A separate test reducing
only the code font left the median at 21 tasks.

A second test with the normal trace categories gave the background the
same 220 ms colour transition as the page. Across two copies per variant
and eight observations per action per copy, median idle presentation for
code and tables fell from 25.374 / 25.403 to 24.297 / 24.277 ms. Settings
clicks did not improve and long-response typing results varied across
copies. These results alone cannot establish an improvement in the
completion work budget.

All seven themes kept the same measured element positions and dimensions
at 1440 and 390 px with that transition. In a second capture, the phone
screenshots differed at 3 to 13 of 208,656 pixels per theme by at most
two colour levels out of 255. Six desktop screenshots were identical.
The seventh differed at 28 pixels by one level. Without a matching fade,
the test background briefly differed from the page during theme changes.

## Input at completion

Using separate fresh pages for each workload, Playwright issued input on
dispatch of `turn_end`. Four browser launches each ran two copies of each
build with rotating page order. Each cell reports the two separate medians
in milliseconds, sixteen observations per copy and action across launches.
These small local samples describe typical timing on this Intel i5-8350U.
They cannot establish p99 or replace the hosted controls.

| Action | Code/table base | Code/table draft | Long base | Long draft |
|---|---:|---:|---:|---:|
| Type in prompt | 22.4 / 22.9 | 23.1 / 23.2 | 21.1 / 21.2 | 28.2 / 27.5 |
| Click Settings | 103.3 / 101.6 | 105.1 / 106.4 | 100.0 / 103.0 | 121.7 / 118.4 |
| Scroll transcript | 34.1 / 34.0 | 33.8 / 34.1 | 34.3 / 34.2 | 34.6 / 34.2 |

Typing and clicking use Chrome's [EventTiming duration](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/timing/performance_event_timing.cc#L352-L361)
for keydown and click. The test also required the character in the prompt
and the Settings card in the DOM. Scroll measures from `turn_end` until
the transcript moved up more than 100 px. It does not time a painted frame.

A separate test with the old JavaScript and new CSS measured median
keydown duration of 21.288 ms for long responses. With the new JavaScript
and old CSS it was 30.872 ms. Restoring the old CSS did not eliminate the
local delay.

Another control ran 125,000 iterations of the same integer calculation after
observing indicator removal. For long responses the median was 0.222 ms
on the base and 0.667 ms on the draft. Adding twelve frames between the
last update and dispatch in the diagnostic brought the base to 0.696 ms
and the draft to 0.688 ms. The heavier last update on the base preceded
a faster execution of identical work. We did not measure processor frequency
per turn. No specific power-management mechanism is established.

Repeating the spacing test with input and without the calculation gave
the following medians across eight trials per action and variant.

| Long response | Base | Draft | Base with 12 extra frames | Draft with 12 extra frames |
|---|---:|---:|---:|---:|
| Keydown | 21.030 ms | 28.210 ms | 34.507 ms | 35.034 ms |
| Settings click | 104.605 ms | 122.605 ms | 128.892 ms | 123.666 ms |

The typing gap shrank because the base slowed more. Delaying completion
would penalize both builds. Only the diagnostic varied the spacing.
The machine's power settings, application and acceptance checks were
left intact. None of the diagnostics forced garbage collection.

## Full-stream input on GitHub Actions

[Run 51184701233](https://github.com/mirafold/mirafold/actions/runs/51184701233)
compared `dd66015` with `20dc04e`. The roughly 7 ms local increase in
median typing duration on long responses did not recur. Both draft
copies added about half a millisecond. The machines, Chrome version and
streaming pattern differed from the local probe, so this result cannot
identify the cause of the local delay.

Chrome 158.0.8127.88 ran at normal speed on an AMD EPYC 9V74 for long
responses and an Intel Xeon 6975P-C for code and tables. Compare builds
within each workload. Each job used 36 fresh browsers, each with one
baseline page and two isolated draft pages. All six creation orders were
crossed with all six measurement orders. Input order was balanced too.
Each page received a full warmup and a separate full stream per action.
The [driver](../scripts/check-response-input.ts) required an answer
mutation and a subsequent frame callback for each of 50 updates, then
sent browser input on dispatch of `turn_end`. The median interval from
dispatching the final update to `turn_end` was about 83 ms. This tests
a specific cadence with scripted messages, without network or model delay.

Each cell below is the upper median of 36 trials in milliseconds. Typing
and Settings use Chrome's keydown and click durations. Scroll is elapsed
time from `turn_end` to observed upward movement over 100 px. Every trial
required the expected prompt value, open Settings card or scroll movement.

| Workload and action | Base | Draft A | Draft B | A − base | B − base |
|---|---:|---:|---:|---:|---:|
| Long response, type | 19.071 | 19.581 | 19.554 | +0.510 | +0.483 |
| Long response, Settings | 66.479 | 67.369 | 66.528 | +0.890 | +0.049 |
| Long response, scroll | 34.103 | 34.140 | 34.161 | +0.037 | +0.058 |
| Code and tables, type | 19.796 | 20.459 | 20.312 | +0.663 | +0.516 |
| Code and tables, Settings | 58.253 | 59.288 | 59.359 | +1.035 | +1.106 |
| Code and tables, scroll | 34.082 | 34.134 | 34.174 | +0.052 | +0.092 |

The [analysis](../server/testing/presentation-input.ts) resampled whole
matched browser groups 5,000 times with replacement, seed 20261222.
These are exploratory 95% intervals for differences of medians, in ms.
All six comparisons between the two identical draft copies include zero.

| Workload and action | A − base | B − base | B − A |
|---|---:|---:|---:|
| Long response, type | [+0.372, +0.743] | [+0.355, +0.658] | [−0.246, +0.147] |
| Long response, Settings | [−0.379, +1.505] | [−0.647, +0.688] | [−1.654, +0.536] |
| Long response, scroll | [−0.020, +0.093] | [−0.013, +0.103] | [−0.036, +0.071] |
| Code and tables, type | [+0.272, +0.991] | [+0.193, +0.809] | [−0.476, +0.193] |
| Code and tables, Settings | [+0.053, +2.221] | [+0.102, +1.822] | [−1.115, +0.730] |
| Code and tables, scroll | [−0.019, +0.129] | [−0.051, +0.167] | [−0.085, +0.080] |

### Slower individual interactions

As a follow-up, compare each draft trial with its browser's baseline.
The two copies share that baseline. Counting individual increases over
3 ms here is descriptive and does not apply an acceptance rule to input.

- Long-response typing exceeded its paired baseline by over 3 ms in
  7 of 36 trials on A and 4 of 36 on B. All eleven overlapped a major
  garbage collection that started after the character entered the prompt.
  The median extra duration across those eleven was 3.622 ms. The median
  overlap with the recorded major collection was 1.439 ms. The overlap was
  shorter than the increase in every case. It cannot explain the entire
  difference. No baseline keydown overlapped major or minor collection.
- Code/table typing had one such increase on A and none on B. Settings
  clicks exceeded the paired baseline by over 3 ms in 8 trials on A and 4
  on B for code and tables, with no overlapping major or minor collection.
  Long-response clicks did so in 6 and 2 trials. No scroll trial in either
  workload exceeded its paired baseline by over 3 ms.

## Decision and evidence

Retain the draft's code width, font size and immediate appearance.
The measurements do not justify delaying completion, forcing collection
or rolling back streaming reuse. The input samples describe typical
latency under this test. They cannot certify p99, clear the two failed
processing checks or resolve the five unmeasured cases. Keep PR #136 open.

Replaying the retained events reproduced every timing and both summaries
for all 648 interactions. The production bundle hashes match the original
completion study and each workload's text digest matches the local smoke
test. Both hosted ZIPs are in the local evidence cache. Their SHA-256
digests match GitHub's artifact digests.

| Archive | SHA-256 |
|---|---|
| `51184701233-long-row-input.zip` | `79db5097e07ed98dc1fffb61716ffe2c07ab2f46a6a0717f594be77a6b3bdd8a` |
| `51184701233-code-table-input.zip` | `a0427382977d8f23156d270a1c0f1a68a144aaf6985cc06cafb2669afeb56ce6` |

The local evidence cache holds the scripts, summaries, 1,984 local
observations including exploratory variants, and the second screenshot
set in `local-completion-graphics-20261222.zip`. Its SHA-256 digest is
`afcbf3f0096f59f0f6e90f0f98569d8295d2f06bd4604f9e7051132969a8eed1`.
The original hosted archives and build identities are listed in the
[follow-up record](response-presentation-followup.json).
