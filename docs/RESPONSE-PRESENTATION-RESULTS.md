# Response presentation — validation record

December 20, 2026. Branch `feature/response-presentation`, based on `next`
at `dd66015a2ca5b2f4280ade932bb20d13c1048cdd`.

The agreed six-level presentation is implemented and functionally verified.
**Performance acceptance remains open.** A numerical pass in one condition
does not clear another condition, and unresolved timing variation is not
evidence that the candidate meets the budget. PR #136 remains draft.

The subsequent [hardening record](RESPONSE-PRESENTATION-HARDENING.md)
documents repaired measurement/test gaps, reproducible archive analysis,
scoped security checks, and a bounded stylesheet diagnostic. It preserves
the acceptance failures below; it does not supersede them with a pass.
The later [environment investigation](RESPONSE-PRESENTATION-ENVIRONMENT.md)
tested a quieter local setup and fresh hosted runners. Both attempts still
lacked calibration precision; no new baseline/candidate result clears the
original findings.

The later [independent controlled comparisons](RESPONSE-PRESENTATION-CONTROLLED.md)
support the streaming budget for four workloads at each speed. Three
comparisons were skipped when identical builds varied too much. At 4×,
long-response p99 increased by 0.896ms with a 95% upper bound of 3.320ms.
Full performance acceptance and completion latency remain open.

The later hundred-pair study also established that repetitions inside one
fixed browser/page pair cannot estimate variation between browser instances.
These historical comparisons remain descriptive after any timing correction;
they cannot certify the feature under the current independent-pair design.

Later trace inspection confirmed that the version 1 totals recorded below
omit some main-thread garbage collection, dispatch and hit testing. They
remain historical measurements, not acceptance evidence. The environment
record documents the version 2 correction and separate recalculation of
complete retained trace sets. Earlier runs without every trace cannot be
silently converted or reported as passing under the corrected metric.

## Implementation and scope

Production changes are confined to five stylesheets and removal of the
ordinary request glyph in `OutputZone.tsx`. Requests use proportional type;
headings and spacing establish a clearer hierarchy; prose and text components
share a 44rem measure; direct code and tables can use the 1160px technical
width; activity labels use UI type while technical strings remain monospace.
Decorative output arrival animations are removed. No rendering scheduler,
agent execution, protocol, projection, or dependency change was introduced.

The built CSS grows from 102,972 to 103,881 bytes (+909); the main JavaScript
bundle shrinks from 866,181 to 866,108 bytes (-73). There is no new font
download or external asset. The measured production source is the same
through commits `b475c71`, `3d2ec95`, and `a19b169`; the latter commits change
test tooling and documentation only.

Test changes add a deterministic review fixture, two presentation browser
cases, a production-browser comparison driver, and four trace-analysis
tests. Existing decorative assertions and nine PNG snapshots were updated
deliberately. Input behavior, exact content, copy results, disclosure state,
and failure visibility checks remain. The phone-navigation fixture now uses
eight turns: six compact requests left only 83px of scroll range, insufficient
for its unchanged earlier-response navigation assertions.

Documentation changes record the new composition contract in the architecture
and live-document documents, preserve the approved proposal, and keep Phase RP
and the parent roadmap aligned with the actual acceptance status.

## Functional and visual validation

[CI run 50649188466](https://github.com/mirafold/mirafold/actions/runs/50649188466)
passes on `a19b1693c45c9c015163f122a781bef110e0f67a`:

- 1,516 unit tests, typecheck, and current third-party notices.
- 199 integration tests and production builds/consumer package checks.
- 174 browser tests and 11 cross-browser/visual cases.
- Native-agent compatibility and DCO also pass. Automated review completed
  without findings on this commit.

The local focused presentation/navigation cases passed three consecutive
unchanged runs. A temporary hidden-error mutation proved and repaired an
assertion that previously inspected text without ensuring visibility. A forced
budget-success mutation failed its targeted test. Independent test review
also required the separate mutation-frame gate; a synthetic added-frame
example now fails even with unchanged work time. No temporary mutation remains.

Local dotenv-related and repository-inspection tests were excluded, and local
builds ran in isolated copies without dotenv files. The full CI results above
are distinct from those scoped local runs. One interrupted local integration
run was completed by running its remaining files; no product defect was
inferred from the interruption.

Complete desktop and phone screenshots were inspected with ordinary fonts and
with corrected role-preserving snapshot normalization. The additional final
review covers all seven themes, with overflow checks and no serious or critical
axe findings. Existing tests exercise side panels, pinning, keyboard controls,
copying, links, streaming/replay identity, follow-tail, and reading earlier
output. Chromium, Firefox, and WebKit pass their existing browser matrix.

Fixed-content density measurements use the visible content span, excluding
empty viewport height and zero-height children. Exact text is preserved:

| Viewport width | Explanation height change | Review height change |
|---|---:|---:|
| 1440px / 980px | +2.26% | +4.97% |
| 390px | -1.37% | -0.33% |
| 320px | -1.42% | -0.36% |

All remain within the agreed 15% height-growth guard. Desktop prose is 704px
wide; direct technical blocks can use 1160px. Nested Markdown stays contained,
and code/tables own their horizontal scrolling.

## Timing method

The reference environment is Chrome 159.0.8154.112 on Linux 6.17.0-35-generic,
Intel Core i5-8350U at its reported 1.70GHz model designation. This is not a
claim that its operating frequency stayed fixed. The viewport is 1440×1000;
conditions are unthrottled and 4× DevTools CPU throttling. Both production
builds use identical dependency locks and deterministic wire payloads.

Each block has three warmups and twenty alternating baseline/candidate pairs,
with fifty content-changing batches per side per pair. The real production
wire handler, projection, rendering, and CSS handle every batch. Rendered
text must match apart from the removed decorative glyph. No screenshot or
geometry polling runs inside the timed interval, and other browser/test work
is paused while timing runs.

The original driver unions nested main-thread work intervals from Chrome traces and
reports scripting, style, layout, and paint separately. It also records first
and last content-mutation frame offsets. Every condition passes its median,
p95, and p99 mutation-frame gate. The subsequent hardening adds a maximum
check, which flags the rare code/table observation described below. Tools first mutate in the dispatch frame
and finish in the next frame on both builds. Other samples use one frame,
except one candidate code/table 4× sample with first/last offsets of two
frames; all 1,000 baseline samples in that condition use one. This maximum
outlier is retained and its cause is unverified. These measurements describe
scheduling, not physical display timestamps.

The original 3ms median/p95/p99 budget and reproducible 5ms increase limit are
unchanged. The driver's maximum difference between fifty separately calculated
batch medians is a conservative alert. Selecting the largest of fifty values
does not itself prove a reproducible code-attributable increase; unchanged-build
controls also trigger it. Original alerts are retained and selected positions
are fixed before independent confirmation.

Uncertainty is assessed by resampling complete matched run pairs, retaining
all fifty batch positions together: 2,000 deterministic draws, seed 20261220,
with 95% percentile intervals. Quantiles use the same sorted-index convention
as `presentation-timing.ts`. Updates inside one run are not treated as 1,000
independent trials. The selected-maximum bootstrap interval remains diagnostic,
not an additional acceptance gate. No control noise is subtracted from a
candidate result.

## Completed numerical comparisons

Values are candidate-minus-baseline milliseconds. Positive values mean more
observed work. The unthrottled long-row and painting rows retain the original
blocks together with their predeclared confirmations; no failing run is dropped.

| Condition | Run pairs | Median | p95 | p99 | Numerical gate |
|---|---:|---:|---:|---:|---|
| Prose, 1× | 20 | +0.114 | -0.495 | -0.778 | Pass |
| Long row, 1× | 60 | -0.402 | +0.020 | -0.943 | Pass |
| History, 1× | 20 | -3.459 | -3.130 | -2.296 | Pass |
| Code/table, 1× | 20 | -4.107 | -5.136 | -8.145 | Pass; tail precision unresolved |
| Tools, 1× | 20 | -3.248 | -5.449 | -4.042 | Pass |
| Paintings, 1× | 40 | +0.221 | +0.294 | +0.302 | Pass |
| Prose, 4× | 20 | +0.100 | -2.293 | -22.496 | Pass |
| Long row, 4×, initial | 20 | -1.115 | +4.750 | +46.728 | Fail |
| History, 4× | 20 | -9.144 | -5.712 | -14.486 | Pass |
| Code/table, 4× | 20 | +1.643 | -6.036 | +33.474 | Fail |
| Tools, 4× | 20 | -7.821 | -4.579 | -12.283 | Pass; tail precision unresolved |
| Paintings, 4× | 20 | +0.415 | +1.859 | +7.112 | Fail |

After its fixed final extension, long-row 1× has a p99 uncertainty upper bound
of +1.899ms and maximum separate-batch-median difference of +3.768ms. The first
independent confirmation did not reproduce its initial selected spikes at
the frozen positions. Painting
1× has p99 upper bound +2.669ms and maximum separate-median difference +3.098ms.

Code/table 1× still has p95/p99 upper bounds of +8.516/+9.671ms despite its
negative point estimates. Tools 4× has a p99 upper bound of +8.423ms. Those
numerical passes do not establish the required tail precision. The initial
three failing 4× conditions also have wide intervals spanning improvements
and increases above the budget.

## Controls, diagnosis, and remaining acceptance

The initial fixed-timer control was superseded after a probe found 162 setup
animations still running at its boundary. Setup now waits for actual mutations
and finite animations to settle without suppressing motion. The corrected
1× prose control passes. Other unchanged controls demonstrate the selected
maximum's variability; for example, 4× history reports +10.741ms and 4× long-row
reports +13.376ms despite identical builds.

The 4× long-row unchanged control has median/p95/p99 differences of
-1.734/-11.301/-11.624ms. Its selected per-batch alert still fails the automatic
gate, and its p99 uncertainty interval spans -47.543 to +8.119ms.

The fixed twenty-pair candidate confirmation also fails: median/p95/p99
differences are +1.840/+9.349/+28.028ms. The original nine flagged positions
were recorded before it started. Positions 6, 45, and 47 still exceed 5ms by
the separate-median statistic; the control also exceeds 5ms at position 6.
Matched-pair values and all original observations are retained in the record.

Pooling both candidate blocks preserves forty pairs and 2,000 updates per
side. Differences are +0.851/+2.296/+37.015ms; the selected maximum is
+13.880ms. The p99 uncertainty interval is -0.484 to +93.832ms. **This remains
a numerical failure with unresolved causal attribution.** The unchanged
control does not excuse it, and the other failing 4× conditions remain open.
The bounded confirmation is complete; further repetition of this same matrix
is not a demonstrated route to resolving the three-millisecond requirement.

Trace diagnosis uses Chrome's thread clocks as additional evidence only. Some
individual outliers contain substantial elapsed time outside active thread
execution. For context, the initial long-row 4× p99 thread-work difference is
+3.436ms versus +46.728ms for elapsed work; code/table is +1.254ms versus
+33.474ms. These percentile differences are not additive and do not establish
an exact attribution or cause. They do not replace the elapsed-work gate or
prove performance compliance. No speculative product edit was made from them.

One painting confirmation was interrupted after ten trace pairs when the
browser stopped producing output; its exact exit cause remains unverified.
Its partial traces are preserved locally but excluded from acceptance. A
complete replacement block is included above. An earlier multi-case browser
interruption occurred after five completed desktop cases; those complete
cases are retained, and paintings ran separately. Later comparisons use a
fresh browser per case and retain all measured traces.

First-content records are the first streaming batch after a page reload and
settled setup, using a warm browser cache. They are not cold network-load
measurements. These original streaming samples exclude `turn_end`; completion
fidelity is covered separately by the existing tests and source review. The
hardening driver now records completion separately, but completion tail-budget
acceptance remains unresolved. There is no
physical-phone timing or universal device-latency claim.

The [measurement index](response-presentation-measurements.json) contains every
condition's final analysis and archive checksum. The accompanying
[compressed measurement record](response-presentation-measurements.json.gz)
preserves every complete candidate/control block, original results, ordered
per-update measurements, build identities, first-content observations,
confirmation plans, and uncertainty results. Its `sampleFields` array names
the compact sample columns. Full Chrome traces remain in the local evidence
directory under `/tmp/mirafold-response-presentation/artifacts`; they are not
included in the repository archive.

The remaining work is performance diagnosis and a measurement setup precise
enough to evaluate the unchanged budget. Any proposed product change needs
an observed causal link first. Functional readiness does not authorize
marking this requirement complete or merging the draft. No merge or
production deployment occurred.
