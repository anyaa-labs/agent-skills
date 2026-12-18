# Statistics Playbook

> Facts in this playbook come from `references/eval-methodology-2026-12.md` (researched 2026-12-18), section 4 (statistics), plus the judge-estimation and online-monitoring items from sections 3 and 7. Strength labels follow that file: `practitioner consensus`, `one author's practice`, `suggestive`, `single-result`, `vendor-claim`. The report did not extract most formulas (listed under "Not sourced"); this playbook says where a formula is needed and does not invent one.

## When to load

Load in DESIGN when deciding sample size, trials and reporting; in BUILD when writing the runner's aggregation and report code; in AUDIT when scoring whether reported numbers can bear the decisions made on them; in CLIMB before declaring that a change helped.

## Method

1. **State the decision and the smallest difference that matters.** Example: "ship if the new version is at least 3 points better on task success." Everything below serves that sentence. If nobody can state the difference that matters, the eval cannot be sized; go back to `error-analysis.md` step 1.
2. **Identify the unit of independence.** If rows share a passage, repo, environment, fixture or document, they are clustered; compute standard errors clustered on the unit of randomisation. In the source authors' experience clustered SEs on popular evals were more than 3x the naive SEs. If rows are truly independent, the plain standard error of the mean applies. If you are unsure, assume clustering and check. Agent tasks that share state (leftover files, caches, resource limits) are clustered by mechanism (Anthropic, 2026-01-09).
3. **Report an interval, never a bare mean.** Treat questions as a sample from a universe of questions; 95% CI = mean plus or minus 1.96 x SEM (Anthropic, 2024-11-19; Miller, 2024-11-01). Put n, cluster count, trial count and CI beside every headline number.
4. **Handle repeated trials before computing the SE.** If each task runs several times, average the trials to a per-task mean first, then compute the SE across tasks; trials of one task are not independent items and counting them as rows understates the SE. This is variance reduction too (resampling per question; e.g. Inspect's `epochs`). No source gives a trial count; set it from how much per-task variance blocks the decision in step 1, and from cost.
5. **Choose the aggregate by what the user experiences.** If one success among k attempts is enough (for example, coding with a verifier), report pass@k. If every attempt must succeed (customer-facing consistency), report pass^k. Report pass^k from the per-task trial results; do not extrapolate from a single per-trial rate. Worked example below.
6. **Compare two systems on the same items, paired.** Run both on the same tasks and take per-item differences; report mean difference, its SE, CI and the correlation between the two systems' per-item scores. The SE of the difference falls as that correlation rises; reported frontier-model correlations are 0.3-0.7 (Anthropic, 2024-11-19). If the items differ between runs, the comparison is unpaired and wider; say so.
7. **Power before running.** Pick the effect and the null, then compute the number of questions needed. The report does not reproduce the formula; it is in Miller (arXiv 2411.00640; not verified in abstract). If you cannot compute it, do not guess; use a small pilot to estimate variance and then size. If the required n exceeds what you can label, change the decision (a larger minimum difference) rather than running an underpowered eval.
8. **Small samples and rare rates.** If the metric is a defect rate on a small set, use the simple-proportion arithmetic in the worked example for orientation, state which interval method you used, and size on the upper bound of the interval, not the point estimate. No source gives Wilson, Clopper-Pearson or bootstrap guidance; if n is small or the rate is near 0% or 100%, say the method is unsourced and pick one deliberately.
9. **Count slices and correct for them.** Preregister the main metrics, comparisons, slices and thresholds. If you report more than a few slices, correct for multiple comparisons (the source requires correction but names no method) and mark unplanned slices exploratory. Attach uncertainty to every estimate. A 4-point gap (98% vs 94%) on one safety eval in the source was not statistically significant.
10. **Add judge error to the budget.** If a judge produces the labels, report its TPR and TNR separately (not raw agreement) and use them to correct the estimated true failure rate (Hamel and Shreya FAQ; the correction formula is not extracted). If you compare two models, calibrate each against its own human labels; one analysis found that bias correction sharing calibration across compared models can flip the comparison with high apparent confidence (Fiedler, 2026-05-07, theory plus one case study).
11. **Hold the infrastructure fixed and count it as variance.** If runs differ in container, memory, CPU or time of day, those differences are a noise term the sampling CI does not contain. Record the exact resource multiplier per run; specify a guaranteed floor and a separate hard kill threshold per task; rerun at different times. If a difference is under 3 points and configuration is not matched, treat it as unproven (Anthropic, 2026-02-05). See also agent-architect checklist 2.12.
12. **Online scores.** Score sampled live traffic with reference-free evaluators and track CIs on those scores; if the lower bound crosses the threshold, investigate (Hamel and Shreya FAQ). Use online numbers as a noisier trend; make release decisions on the offline held-out set (Expedia via LangChain, 2026-12-11, self-reported).
13. **Write the report stub.** Every result record has: dataset version, n, clusters, trials per task, metric, mean, SE, CI, comparison type (paired or not), judge version and its TPR/TNR, infrastructure configuration, date.

### Worked examples (arithmetic from the report only)

- **pass^k.** The source's example: 75% per trial over 3 trials gives about 42%. Check: 0.75 x 0.75 x 0.75 = 0.42. This assumes independence and the same per-trial rate on every task; shared state breaks independence. The same system looks like 75% on pass@1 and 42% on pass^3. The tau-bench result shows the pattern: agents under 50% task success had pass^8 under 25% in retail. The report did not extract the unbiased pass@k estimator.
- **Can n=200 prove a 5% bound?** Observed defect rate 3%. Eugene Yan's figures: n=200 gives about plus or minus 2.4%, upper bound about 5.4%, so you cannot claim a rate under 5%. n=400 gives about plus or minus 1.7%, upper bound about 4.7%, so you can. Halving the margin takes about 4x the samples (200 to 400 only shrinks 2.4% to 1.7%). Arithmetic cross-check, not a sourced formula: 1.96 x sqrt(0.03 x 0.97 / 200) is about 0.024. If those 200 rows come from 20 shared fixtures, treat these margins as optimistic, since clustered SEs can exceed naive ones by more than 3x.
- **Is a 2-point gain real?** No worked number is sourced. Decision rule: if the CI on the paired difference includes zero, or the gap is under 3 points with unmatched infrastructure, report "no detected difference."

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| 95% CI = mean plus or minus 1.96 x SEM | Default interval | [Anthropic](https://www.anthropic.com/research/statistical-approach-to-model-evals), 2024-11-19; [arXiv 2411.00640](https://arxiv.org/abs/2411.00640), 2024-11-01 | Authors' framework; widely used |
| Clustered SEs more than 3x naive SEs | Why shared-source rows inflate confidence | same | Authors' experience on popular evals |
| Frontier-model per-question correlations 0.3-0.7 | How much pairing helps | Anthropic, 2024-11-19 | Reported range |
| n=200 at 3%: plus or minus about 2.4% (upper about 5.4%); n=400: plus or minus about 1.7% (upper about 4.7%) | Sizing a defect-rate bound | [Eugene Yan](https://eugeneyan.com/writing/product-evals/), 2025-11-23 | One author; simple proportion interval |
| 75% per trial gives about 42% over 3 trials | pass^k falls with k | [Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09 | Illustrative example |
| pass^8 under 25% in retail; under 50% success | Consistency gap in agents | [tau-bench, arXiv 2406.12045](https://arxiv.org/abs/2406.12045), 2024-06-17 | Measurement is about gpt-4o-class agents <!-- model-ref-ok: measurement is about this model --> |
| HumanEval 28.8% (1 sample) to 70.2% (100 samples) | pass@k rises with k | [arXiv 2107.03374](https://arxiv.org/abs/2107.03374), 2021 | Measurement is about the Codex model <!-- model-ref-ok: measurement is about this model --> |
| 1x vs uncapped resources: +6 points (p<0.01); infra error 5.8% (1x), 2.1% (3x), 0.5% (uncapped); 1x-3x within noise (p=0.40) | Infrastructure as variance | [Anthropic](https://www.anthropic.com/engineering/infrastructure-noise), 2026-02-05 | Single benchmark, six configurations |
| +1.54 points at 5x RAM on SWE-bench (227 problems x 10 samples) | Same effect, second benchmark | same | Single-result |
| Gaps under 3 points are suspect until configuration is matched | When to doubt a leaderboard difference | same | Source's stated threshold |
| Naive binomial CIs already span 1-2 points | The sampling CI alone is near the infra effect | same | Source's statement |
| Floors of 100 (complex multi-turn) and 1,000 (simple single-turn) items; multi-turn CIs can exceed plus or minus 10 points | Safety-eval floors | [Anthropic](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13 | One org's guidance |
| API vs claude.ai configuration differences up to 34 points on multi-turn safety evals | Configuration is a variable | same | One org, one eval family |
| Doubling time 3.61 months (95% CI 2.08-4.94) vs 1.65 months (CI 0.79-3.99) | How wide a headline trend CI can be | [METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/), 2026-11-20 | Single org, own suite |

## Where sources disagree

- **Practitioner sample sizes versus clustering.** Eugene Yan's n=200 and n=400 figures assume a simple proportion interval; Anthropic's statistics post says clustering can inflate SEs more than 3x. Default in this skill: treat practitioner sizes as lower bounds whenever rows share a source, because the two are compatible only under that reading.
- **Correcting for judge error.** Hamel and Shreya say to correct the estimated failure rate using the judge's TPR and TNR. Fiedler (2026-05-07) shows naive judge-output estimators are biased and that sharing calibration across compared models can reverse a comparison (a single case study, theory plus MMLU-Pro). Default in this skill: calibrate each compared system against its own human labels and report the corrected and uncorrected numbers side by side, because no source tests the correction on agent evals.
- **Sampling CI versus total uncertainty.** Anthropic treats sub-3-point gaps as suspect; the same post notes naive CIs already span 1-2 points, so a CI computed from sampling alone is narrower than the real uncertainty when configuration varies. Default in this skill: report sampling CI and configuration separately and apply the 3-point rule only as a warning, because the source gives it as a skepticism threshold, not a test.

## Build artifacts

BUILD mode writes, in the repo's language and test or eval runner (detect the existing runner and results store and extend them):

- **Aggregation module.** Functions that take per-trial results with task ID, cluster ID and trial index and return: per-task means, mean, SE (plain and clustered), CI, pass@k and pass^k where trials exist. Unit tests with the worked examples above (0.75 cubed is about 0.42; a two-cluster fixture where clustered SE exceeds naive SE).
- **Paired comparison function.** Inputs: two result sets keyed by task ID. Outputs: mean difference, SE, CI, correlation, count of items missing from either side. It must refuse to run silently on mismatched item sets.
- **Result record schema.** The step 13 fields, written with every run and stored with the run.
- **Report template.** A table per metric with n, clusters, trials, mean, CI; a slices section split into "preregistered" and "exploratory"; a configuration section with resource limits and time of run.
- **Sizing note.** The decision, the minimum difference that matters, the interval method used, and the n it implies. Mark any figure not computed with a sourced formula as "unsourced method."
- **Infra configuration file.** Per task: guaranteed floor and hard kill threshold, and the multiplier used.

## Audit findings

### Pass 1 — Critical

### ST-1.1 Decisions made on bare means
Scores are compared or gated with no interval, or a difference under the noise is reported as a win. Detect: read the report and CI output for SE or CI fields; check whether any "improved by N" claim has an interval; look at the gap against 3 points and against the CI. Fix: steps 3 and 6; report "no detected difference" when the interval spans zero.

### ST-1.2 Clustered rows treated as independent
Many tasks share a repo, document or fixture, but the SE is computed over rows. Detect: group tasks by shared source; look in the aggregation code for a cluster key. Fix: step 2.

### ST-1.3 Wrong aggregate for the claim
pass@k is reported where users need consistency, or a single-trial pass rate is presented as reliability. Detect: ask which user experience the metric stands for; grep for `pass@`, `max` over trials, or best-of-n reducers in customer-facing evals. Fix: step 5.

### ST-1.4 Unpaired or mismatched comparison
Two versions are scored on different items, different dataset versions or different runs of the harness. Detect: compare item IDs and dataset version between result files. Fix: step 6.

### ST-1.5 Slice fishing
Many slices, no preregistration, the best one quoted. Detect: slice count in reports against the preregistration record. Fix: step 9.

### Pass 2 — Important

### ST-2.1 No sizing from the decision
n was chosen by convenience; no minimum difference or interval target is written. Detect: look for a sizing note. Fix: steps 1, 7 and 8; see `dataset-design.md` step 8.

### ST-2.2 Judge error absent from the estimate
A judge pass rate is quoted as the true rate with no TPR and TNR. Detect: look for judge-versus-human tables; check the raw agreement is not the only figure. Fix: step 10.

### ST-2.3 Infrastructure noise outside the error budget
Resource limits unrecorded or varying between compared runs. Detect: read run records for CPU, memory and kill limits. Fix: step 11.

### ST-2.4 Trials counted as independent rows
n includes repeated trials of the same task. Detect: the denominator in the SE code against the task count. Fix: step 4.

### ST-2.5 Online scores without intervals, or used to release
Detect: monitoring queries for CI; whether release gates read online data. Fix: step 12.

### ST-2.6 Interval method unstated
Detect: report text; code comments. Fix: step 8; write the method in the report stub.

## Suppressions — DO NOT flag

- A fully deterministic scorer on a deterministic system needs no trials and no CI beyond item sampling error.
- A smoke test whose only purpose is detecting hard breakage does not need power analysis; flag only if a quality claim is drawn from it.
- An exploratory first pass explicitly labelled as such, before any decision relies on it.
- A single trial per task when the system under test is deterministic and the harness is pinned.
- Unplanned slices clearly marked exploratory.
- Absence of an interval for a one-off demo not used to compare or gate anything.

## Not sourced

- The formulas were not extracted: clustered SE, paired-difference SE, power or minimum detectable effect, the unbiased pass@k estimator, and the judge-error correction. They are in Miller (arXiv 2411.00640; not verified in abstract) and the cited papers; open them before writing code that needs them.
- No sourced Wilson, Clopper-Pearson or bootstrap guidance for agent evals; Inspect's clustered-SE and bootstrap documentation could not be opened.
- No power calculation for pass^k.
- No rule for trials per task.
- No named method for multiple-comparison correction.
- No A/B sample sizes, sequential-testing guidance or drift-alert thresholds for LLM features.
- No published rate of hosted-judge drift over time.
- No confirmed Anthropic recommendation for the number of trials in CI.

## Sources

- [Anthropic, A statistical approach to model evaluations](https://www.anthropic.com/research/statistical-approach-to-model-evals), 2024-11-19
- [Evan Miller, statistical approach paper (arXiv 2411.00640)](https://arxiv.org/abs/2411.00640), 2024-11-01
- [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09
- [Anthropic, Quantifying infrastructure noise](https://www.anthropic.com/engineering/infrastructure-noise), 2026-02-05
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13
- [Eugene Yan, Product evals in three simple steps](https://eugeneyan.com/writing/product-evals/), 2025-11-23
- [Hamel Husain and Shreya Shankar, Evals FAQ](https://hamel.dev/blog/posts/evals-faq/), 2026-09-18 (modified 2026-11-28)
- [tau-bench (arXiv 2406.12045)](https://arxiv.org/abs/2406.12045), 2024-06-17
- [Codex paper (arXiv 2107.03374)](https://arxiv.org/abs/2107.03374), 2021
- [Fiedler (arXiv 2605.06939)](https://arxiv.org/abs/2605.06939), 2026-05-07
- [METR, Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/), 2026-11-20
- [LangChain, Expedia Group evaluation story](https://www.langchain.com/blog/evaluation-of-agentic-products-powered-by-langsmith-at-expedia-group), 2026-12-11
- [Inspect options (epochs and reducers)](https://inspect.aisi.org.uk/options.html), undated
