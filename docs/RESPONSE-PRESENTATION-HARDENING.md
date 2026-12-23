# Response presentation hardening

December 20, 2026. Follow-up on `feature/response-presentation`, starting
from `04f2fa1`. This pass audits the presentation change and its verification
tooling. It is not a whole-project security certification or a new design.
The subsequent [environment investigation](RESPONSE-PRESENTATION-ENVIRONMENT.md)
records the quieter local control, fresh-runner controls, and their limits.
Subsequent inspection also established that these historical version 1
totals omit some recorded renderer work outside named callbacks. The
environment record describes version 2 and separate trace recalculation;
this record is preserved, not retroactively presented as corrected timing.
The later sampling investigation also limits these fixed-page measurements
to descriptive evidence: repeating one browser/page pair does not estimate
variation between browser instances, even after correcting its timing totals.

The project rules used here are: “New code lands with tests in the matching
tier” and “agent output never renders, wraps, or intercepts the prompt box,
the socket, credentials, or shell-owned affordances” (`CLAUDE.md`). The
test-audit workflow additionally requires proving suspect tests with a
temporary broken implementation and obtaining a fresh cold review.

## Findings and disposition

1. **Rare-frame false pass.** The previous frame gate accepted 999 one-frame
   samples and one two-frame sample against 1,000 one-frame baseline samples.
   Its median/p95/p99 assertions missed the recorded code/table outlier.
   The repaired gate also compares the maximum; a rare extra frame requires
   diagnosis. This remains an observational check, not proof that a styling
   change caused a delay. The new regression fails against the old gate.
2. **Completion was outside the measured interval.** The previous driver sent
   `turn_end` after disconnecting its observer and closing the last sample.
   It now measures completion separately, waits for actual shell activity
   removal, and keeps its observations out of streaming statistics. One
   completion per run is not enough to certify a 1,000-sample tail budget:
   completion acceptance remains unresolved. The browser driver test fails
   against the previous driver and verifies actual trace marks on both sides.
3. **Content comparison erased literal glyphs.** Removing every `❯` before
   equality could make `a❯b` and `ab` compare equal. The content oracle now
   walks the output text after timing and excludes only the ordinary request's
   decorative glyph element. Literal request/answer/command glyphs remain,
   and the real transcript is not mutated. Existing timed payloads contained
   no literal `❯`, so this does not invalidate their recorded comparisons.
4. **Saved-data analysis depended on temporary tooling.** The repository now
   owns the archive loader, deterministic matched-run resampling, validation,
   and command that reproduces every historical point estimate. The loader
   rejects lost runs/batches, duplicated source blocks, altered columns, and
   non-finite values. The CLI verifies the compressed archive's checksum and
   sizes before analysis, refuses dotenv paths, and never overwrites a prior
   output file.
5. **Renderer connection was not covered by the Markdown unit tests.** In an
   isolated copy, bypassing `OutputZone`'s URL filter left all 14 Markdown
   unit tests green. The added real-browser test failed on the unsafe link.
   It covers raw HTML, mixed-case/entity-encoded dangerous links, hostile
   image sources, ordinary links, literal requests, and a working composer,
   through both prose and card rendering. The real filter was restored
   exactly. No production vulnerability was demonstrated in the unmodified
   application.
6. **The first resampling test did not protect clustered tails.** A temporary
   mutation that treated batches as independent observations survived the
   initial median-only assertion. The repaired test checks median, p95, and
   p99 uncertainty together; the same mutation now fails. This matters
   because updates within one browser run share conditions and cannot be
   counted as independent runs to manufacture narrower uncertainty.

## Reproducing the retained analysis

With the repository dependencies installed, this prints the complete report:

```sh
yarn tsx scripts/analyze-response-presentation.ts
```

`--condition long-row-4` selects one archived comparison. `--out` writes a
new file and refuses an existing one. The command consumes the committed
measurement index and compressed archive; it does not need `/tmp` files,
a browser, a model, or new timing runs. It checks the recalculated baseline,
candidate, differences, and maximum separate-batch-median difference against
the historical record before producing results.

The historical Python bootstrap method, seed, resample count, and resulting
intervals remain in the original archive; the sampled index sequences do not.
The repository implementation explicitly specifies
`xorshift32-v1`, seed 20261220, and 2,000 complete matched-run resamples. Its
new intervals are reproducible but are not claimed to use the historical
Python draws. Both build sides share each run-pair draw and retain all batch
positions together. The selected-maximum statistic remains a conservative
alert, not proof of reproducibility or an independently selected hypothesis.

[The saved reanalysis](response-presentation-reanalysis.json) reproduces all
twelve point comparisons and preserves the three numerical failures and two
additional tail-precision questions. Its frame gate also flags the single
two-frame code/table observation. It is not a new performance pass.

## Scoped security review

The actual production diff remains five stylesheets and removal of one
decorative span. This follow-up changes test/tooling/configuration and
documentation only. Markdown rendering, URL filtering, agent execution,
permissions, protocol, and sandbox behavior are behaviorally unchanged.

The existing raw-HTML/hostile-image and stripped-scheme unit tests fail when
the shared URL transform is bypassed. The added browser assertions check
the actual DOM, so a browser security policy masking an unsafe element's
execution cannot by itself make them pass. Hostile Markdown remains visible
as inert text; allowed links still work. External fixture requests are
blocked and no real provider is contacted.

The locked dependency audit reports zero advisories across 481 dependencies.
There is no dependency or lockfile change. CI and publishing configuration
are unchanged: PR jobs have read-only contents permission, actions are
commit-pinned, and publishing credentials are restricted to the separate
release job. The package's `files` allowlist excludes these scripts, test
fixtures, measurement archives, and documents. Added fixtures are synthetic;
the retained archive contains measurements and build metadata, not captured
user conversations. Dotenv files and `decks/` were not inspected.

## Bounded performance diagnosis

Four predeclared diagnostic conditions used identical candidate JavaScript
on both sides. The first substituted the candidate stylesheet for itself;
the other three compared the original `next` stylesheet with the candidate
stylesheet. Both sides omitted the old request glyph. Each condition used
three warmups, eight matched run pairs, fifty updates per run, and 4× CPU
throttling. These are 3,200 streaming updates and 64 separate completion
observations, all retained; none of the four conditions meets the minimum
twenty-pair acceptance requirement.

Candidate minus baseline differences in milliseconds:

| Condition | Median | p95 | p99 | Largest separate-batch median difference |
|---|---:|---:|---:|---:|
| Identical stylesheet, long response | +3.999 | +5.376 | +2.445 | 130.362 |
| Stylesheet comparison, long response | +11.661 | +86.450 | +64.751 | 109.341 |
| Stylesheet comparison, code/table | +3.348 | +76.747 | -11.250 | 275.365 |
| Stylesheet comparison, paintings | -1.755 | +13.507 | -9.299 | 70.527 |

The deterministic whole-run bootstrap's 95% p99 intervals are respectively
[-26.805, +88.555], [-51.759, +126.033], [-333.243, +258.868], and
[-109.945, +59.894]ms. Median and p95 intervals also span zero and substantial
increases. Frame-count maxima and percentiles agree within these four
diagnostics. Neither the matching frame counts nor the uncertain elapsed
measurements clear the original performance requirement. The unchanged
control demonstrates variation; subtracting its observed difference would
not establish the candidate's cost.

No builds, test suites, screenshots, or heavy analysis jobs ran during
collection. Brief status/source inspections and a small progress-summary
read did overlap. Host load was reported as 13.49 on eight logical CPUs at
19:29 UTC; its ownership and causal contribution were not established. No
condition was rerun or selected because its result was unfavorable.

The original code/table two-frame observation was also traced: candidate
run 11, batch 21 records 196.850ms of unioned main-thread work and a
200.323ms commit, versus 235.835ms and 189.205ms for its matched baseline.
The queue flush executes on the first frame on both sides; the candidate
has an additional React scheduler callback and observed animation frame
before committing. The scheduler source
is unchanged. This explains why that pair's work total and frame count do
not move together; it does not establish why the extra callback occurred or
whether the presentation change caused it.

[The diagnostic index](response-presentation-hardening-index.json) records
the archive checksum, sizes, conditions, and limitations.
[The compressed record](response-presentation-hardening-measurements.json.gz)
contains all measurements, metadata, the declared plan, and the exact frozen
diagnostic driver. That driver marked the first body mutation as completion
commit, although final settlement waited for activity removal; the repository
driver now waits for actual activity removal before marking commit. The
historical completion observations remain diagnostic and cannot certify
completion latency. Full traces remain in the local evidence directory,
outside the repository archive.

Reproduce [the diagnostic reanalysis](response-presentation-hardening-reanalysis.json):

```sh
yarn tsx scripts/analyze-response-presentation.ts --index docs/response-presentation-hardening-index.json
```

All four conditions are explicitly reported as insufficient run-pair
evidence. The original three numerical failures, two additional tail-precision
questions, rare frame, and completion acceptance remain unresolved. No
specific CSS rule was causally established as the problem, so no speculative
production optimization was made. Further timing work needs a quieter,
characterized measurement environment and a declared comparison; another
identical matrix run is not a justified fix.

## Verification and review

Local typecheck and all 23 focused unit cases pass. The five presentation
browser cases passed three consecutive unchanged runs in 30.415, 23.286,
and 23.155 seconds. An independent reviewer also ran the unit and browser
cases successfully. These local runs used isolated copies without dotenv
files; they do not replace full CI.

Temporary mutations proved the repaired protection: the old maximum-free
frame gate, flattened run sampling, mismatched side sampling, global glyph
stripping, completion-blind driver, premature completion marker, and bypassed
URL filtering all fail their targeted tests. The Markdown unit suite remains
useful for the shared filter but did not catch a disconnected renderer;
the new browser test does. Every mutation was restored before proceeding.
Independent cold review repeated the clustered-tail, literal-glyph, and
premature-completion mutations and found no blocking source issue.

Independent evidence review verified all 42,000 original measurements and
their twelve point comparisons, plus all 3,200 new streaming updates and
64 completion observations. The saved original reanalysis also remains
byte-identical after the statistics helper was simplified to sort once.

Source commit `7161510cf90297f3e743d5f88db385b29b94ba58` contains nine
test/tool/configuration files. The production source, dependencies, and
workflows are unchanged by this pass. Documentation and retained diagnostic
evidence are recorded separately, together with a comment-only correction
clarifying what the historical bootstrap archive retains.
[Automated review](https://github.com/mirafold/mirafold/pull/136#issuecomment-7893511772)
found no major issues on this source commit. Final evidence/documentation cold review also passes;
it corrected the distinction between stored bootstrap results and unstored
draw sequences, and narrowed the trace description to observed scheduler
callbacks.

[Full CI on `7161510`](https://github.com/mirafold/mirafold/actions/runs/50672473230)
passes, including typecheck, production builds, package-consumer checks, and
third-party notices. Test-runner durations and counts:

| Suite | Passed | Duration |
|---|---:|---:|
| Unit | 1,521 | 29.110s |
| Integration | 199 | 332.491s |
| Browser | 177 | 563.121s |
| Cross-browser/visual | 11 | 46.336s |

[Agent compatibility](https://github.com/mirafold/mirafold/actions/runs/50672473296),
DCO, and the branch preview also pass. These full CI results are separate
from the scoped local runs and performance experiments. PR #136 remains
draft. No merge or production deployment occurred.
