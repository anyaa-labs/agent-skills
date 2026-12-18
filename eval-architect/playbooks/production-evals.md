# Production Evals Playbook

> Provenance: every fact here comes from `references/eval-methodology-2026-12.md` (researched 2026-12-18), mainly section 7 (production: online evals, guardrails, CI, A/B, drift) and the tooling table in section 9, plus sections 2 and 3 where noted. Strength labels follow the reference: `strong`, `suggestive`, `single-result` for empirical claims; `practitioner consensus` or `one author's practice` for method claims; `vendor-claim` where a vendor describes its own product. A `single-result` or `one author's practice` item is a default or a question to ask, never an established fact. Re-open a page before quoting a number verbatim: the reference was built from extractions, not raw HTML.

## When to load

Load when the system is live or about to be, when the user asks how evals should run in CI, how to monitor quality after launch, whether to A/B test, how to detect drift (including drift of an LLM judge), how production failures should feed the dataset, or which eval tooling to depend on. Also load during AUDIT of any system that has users.

## Method

1. **Lay out the layers and say what each is for.** Anthropic's layered model ("Swiss cheese", unverified: not confirmed from the fetched demystifying page; `practitioner consensus` on layering; the exact cadence is one org's practice):
   - CI evals before merge or launch.
   - Production monitoring: ground truth at scale, but reactive and noisy, and it lacks grading truth.
   - A/B tests: real outcomes, slow, weak on "why".
   - User feedback: sparse, skewed toward severe issues.
   - Transcript review: continuous.
   - Systematic human studies: calibration of the graders.
   For each layer the design names an owner, a cadence and what a failure triggers. If a layer is absent, state why (for example "no traffic for A/B yet").
2. **Design the CI gate.**
   - Use a CI dataset that covers core features, regressions and edge cases; the source says "in many cases 100+ examples" (Hamel/Shreya FAQ, `one author pair's practice`).
   - If a rule can express the check, use a deterministic assertion in CI; keep slow LLM judges for a nightly or pre-release job (Hamel/Shreya; LangChain).
   - Fast code checks block merges. Slower model-judged evals run nightly or before release.
   - The gate config names, per case or suite, a threshold and whether failure blocks. If the team wants a threshold and has no data, set it from the current baseline and say it is a placeholder. The sources' example thresholds (0.90, 0.98) are labelled illustrative and are not recommendations.
   - If the full held-out suite is cheap enough to run per change, run it per change (Expedia, self-reported); if not, split fast and slow suites.
3. **Separate guardrails from evals.** A guardrail runs on the request path and must be fast and deterministic ("a few milliseconds", Hamel/Shreya). A slow LLM judge belongs in an evaluator or a cascade used only on borderline cases.
   - If a low-latency check needs more than rules, consider a small fine-tuned classifier (practitioner suggestion, source not re-verified) and validate it like any other evaluator.
   - Do not adopt off-the-shelf guardrails without testing them on your own failures (Hamel/Shreya).
4. **Separate guardrail metrics from northstar metrics** (Eugene Yan). A guardrail metric is a failure that blocks shipping. A northstar metric is aspirational and tracked over time. Write which is which next to each metric; a blocking metric must have a numeric rule, an aspirational one must not be wired to block.
5. **Score production by sampling.** Run asynchronous scoring on a sample of live traces with reference-free evaluators (there is no ground-truth label online).
   - Cheap checks on every trace; the expensive judge on a nightly sample; track confidence intervals (Hamel/Shreya).
   - Add filters to oversample risky traffic: negative feedback, a specific tool call, metadata, another evaluator's low score (a hosted tracing vendor's docs, `vendor-claim` on its own product; see Numbers).
   - Put a spend cap on each evaluator so a traffic spike cannot make eval cost unbounded. One vendor pauses an evaluator at a weekly cap.
6. **Keep offline and online coherent.** Use the same evaluator code, rubric and result keys in both places. Treat online scores as a noisier trend and use the offline held-out set for release decisions (Expedia, self-reported). Route low online scorers to reviewers; confirmed failures are promoted into the dev dataset.
7. **Decide on A/B.** If traffic is enough and the outcome has a real-world signal (for example users accepting and keeping a suggestion), A/B it. If not, skip it and say so. No source gives sample sizes or sequential-testing guidance for LLM features; do not invent them. Ask the user's statistician, or record the gap.
8. **Set run frequency by cost, saturation and business value** (Hamel/Shreya). Cheap deterministic checks: every change. Medium-cost judges: nightly or per release. Saturated medium-cost judges: about every 2 weeks or retire. Saturated high-stakes judges: before each release.
9. **Detect drift.** Drift has three places.
   - Input drift: the traffic changed. Refresh the discovery set from production: at least 100 fresh traces every 2-4 weeks plus 10-20 outlier traces weekly is one author pair's practice (default, not rule).
   - Criteria drift: reviewers' standards change as they see outputs (Shankar et al.). Treat the rubric as living and re-grade a sample after each revision.
   - Judge drift: a hosted model may change under the same name. Keep a frozen, human-labelled anchor set and re-score it on a schedule (the pattern is an OpenAI image-eval recipe, `vendor-claim`); re-validate on any change of judge, model or rubric (Yang et al., arXiv 2607.08535, When the Judge Changes, So Does the Measurement, `single-result`). Pin the judge model and version in every stored result. There is no sourced alert threshold or measured drift rate; choose a tolerance with the domain expert and record it as a local decision.
10. **Feed failures back.** Production errors and each expert correction become new cases (Anthropic). Representative new failure patterns go into the CI set (Hamel/Shreya). Before adding, run the failure through the split rules: assign it to development or holdout and never let it become training or optimiser data if it is a holdout case.
11. **Treat tooling as a replaceable dependency.** Hosted eval products were shut down or changed owners in 2026 (see Numbers). Store datasets, graders, rubrics, run results and judge pins as plain files you own, in a documented schema, and make the runner able to execute without any hosted service. If the team already uses a hosted tool, add an export step and test the restore.
12. **Prefer custom views to generic dashboards.** Hamel/Shreya prefer narrative dashboards built around your failure modes and custom annotation tools (their "about 10x faster" iteration is an author claim). Build the smallest view that shows failure-mode rates, intervals and the guardrail status.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| "In many cases 100+ examples" | Rough size of a CI dataset | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| Sampling rate 0.1 (an example) | Starting point for online scoring volume | LangSmith online evaluations docs <!-- model-ref-ok: fact is about this model --> | vendor-claim; example only |
| Weekly per-evaluator spend cap that pauses the evaluator | Cost control on online scoring | LangSmith online evaluations docs <!-- model-ref-ok: fact is about this model --> | vendor-claim |
| "A few milliseconds" | Latency budget of a request-path guardrail | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| 0.90 and 0.98 CI thresholds | Illustrations of a build-fail threshold | Expedia story on the LangChain blog, 2026-12-11 <!-- model-ref-ok: fact is about this model --> | self-reported; labelled illustrative by the source; not a recommendation |
| TPR, TNR each with a 95% lower bound (an example field, no values reported); kappa; "evaluator card" per evaluator | Reporting judge calibration | Expedia story, 2026-12-11 <!-- model-ref-ok: fact is about this model --> | self-reported |
| At least 100 fresh traces every 2-4 weeks, plus 10-20 outliers weekly | Cadence to refresh the discovery set | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| About every 2 weeks (saturated, medium cost) or before each release (saturated, high stakes) | Run frequency | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| About 10x faster iteration with custom annotation tools | Why to build a small custom review tool | Hamel/Shreya FAQ 2026-09-18 | author claim |
| OpenAI Evals API and dashboard shut down 2026-11-30 | Tooling churn: hosted eval products end | OpenAI evals guide (developers.openai.com/api/docs/guides/evals) <!-- model-ref-ok: fact is about this model --> | vendor page; notice dated 2026-06-03 per the deprecations page |
| Promptfoo acquisition by OpenAI announced 2026-03-09 | Ownership of an eval dependency can change; both posts say it stays open source | Promptfoo and OpenAI posts <!-- model-ref-ok: fact is about this model --> | vendor posts; closing conditions at the time |
| Free-until dates: trajectory judge free until 2026-12-31; Engine free for new Plus users through year end | Vendor pricing is time-boxed | LangChain posts, 2026-12 <!-- model-ref-ok: fact is about this model --> | vendor-claim |

## Where sources disagree

- **Online scores or offline scores for decisions.** Expedia (self-reported) uses offline held-out results for release decisions and treats online scores as a noisier trend. LangChain's Engine post (2026-12-03) says production goals are tracked because benchmark success does not always match production outcomes (vendor-claim, no quantitative results, no holdout statements). Default in this skill: gate releases on offline held-out results, use online scores to find failures and trends, and feed confirmed failures back into the dataset, because online scoring lacks ground truth. <!-- model-ref-ok: fact is about this model -->
- **How much to gate in CI.** Hamel/Shreya favour deterministic assertions in CI; LangChain puts fast code checks as merge blockers and slower LLM evals nightly; Expedia runs its full held-out suite per pull request. Default in this skill: deterministic checks block merges, judge-based suites run per change only if cost allows and otherwise nightly, because judge variance makes a per-commit hard block noisy. <!-- model-ref-ok: fact is about this model -->
- **Off-the-shelf guardrails.** Hamel/Shreya warn against adopting them blindly; a practitioner suggestion (source not re-verified) is a fine-tuned classifier for low-latency production guardrails. Default in this skill: rules first, a validated small classifier second, no unvalidated third-party guardrail, because every sourced view requires validation on your own data.
- **Dashboards.** Hamel/Shreya prefer custom narrative views; vendors sell generic dashboards (vendor interest). Default in this skill: a small custom view per failure mode, because that is the one position backed by a practitioner's reasons.
- **Where judge pins and drift come from.** The sibling checklist advises pinning the judge model; no vendor page states a drift rate. Default in this skill: pin and re-score an anchor set, because it needs no sourced rate to be useful.

## Build artifacts

BUILD mode writes these for the production stage. Detect the repo's language, CI system, trace store and data format first and reuse them; assume no framework.

- **CI gate config.** A file read by the CI job listing, per suite or case group: the check type (deterministic or judge-based), the threshold, whether failure blocks, and the owning person. A comment records that thresholds are placeholders until a baseline exists.
- **Two suites.** A fast suite (deterministic checks, small, runs on every change) and a slow suite (judge-based or larger, nightly or pre-release), each with a runner command.
- **Online scoring job.** A scheduled job that samples recent traces by a configured rate and filters (negative feedback, tool calls, low scores), runs reference-free evaluators using the same evaluator code as offline, writes scores with trace IDs, and enforces a spend cap.
- **Metric registry.** A file that lists every metric with a type field (guardrail or northstar), a threshold if blocking, an evaluator, a cadence and an owner.
- **Anchor set and drift check.** A frozen human-labelled sample of cases with the labels and the judge pin recorded at labelling time, plus a scheduled script that re-scores it and writes a drift record (date, judge identity, agreement with labels, TPR and TNR).
- **Result record schema.** Every stored result includes judge model and version, rubric version, dataset version, code revision, and cost.
- **Failure-intake queue.** A file or table where production failures and expert corrections arrive, each assigned a root-cause label and a destination (CI set, development set or holdout) with date and reviewer.
- **Portable export.** A command that writes datasets, graders, rubrics, run results and judge pins to plain files in a documented layout, with a test that a clean checkout can run the suite from them. This is the guard against tooling churn.
- **Run schedule.** A table or CI schedule file stating each eval's frequency and the cost/saturation reason for it.

## Audit findings

### Pass 1 — Critical

### PR-1.1 Evals exist only before launch; nothing scores production
Quality in production is judged by complaints. Failures that evals did not cover are invisible, and the regression dataset never learns from live traffic.
**Detect:** no scheduled scoring job, no trace sampling, no failure-intake path; ask "how did the last production failure become a test case?"
**Fix:** add sampled reference-free scoring and an intake queue (Method steps 5, 10).

### PR-1.2 No release gate that blocks on a check
Evals run but nothing stops a regression from merging or deploying. Or a gate exists with a blocking threshold set by guess and nobody can say what it protects.
**Detect:** read the CI config: does a failing eval exit non-zero and block? Which cases and what threshold? Is the threshold tied to a baseline?
**Fix:** a CI gate config as in Build artifacts; deterministic checks block, judge suites on a schedule.

### PR-1.3 Online scores are used as release truth, or offline results are ignored after launch
Online scoring has no ground truth and is noisy; using it alone to decide releases lets a drifting judge approve a bad change.
**Detect:** release criteria cite dashboard scores from production; no offline held-out run in the release checklist.
**Fix:** release on offline held-out results, use online for trends and failure discovery, keep evaluator code identical in both.

### PR-1.4 Guardrails are slow LLM calls on the request path, or evals are used as guardrails
Latency and nondeterminism on the request path. Or the reverse: a blocking requirement implemented only as a post-hoc judge, so violations reach users.
**Detect:** grep request handlers for judge calls; check whether any "must never happen" property has a deterministic runtime check.
**Fix:** fast deterministic guardrail on the path, judge as an evaluator or cascade on borderline cases (Method step 3).

### PR-1.5 The judge is unpinned and drift is never checked
A hosted model may change under the same name. Scores shift and nobody notices. The sources give no drift rate, so absence of a measurement is the finding.
**Detect:** result records lack judge model/version; no frozen human-labelled anchor set; no scheduled re-score; judge or rubric changed with no re-validation.
**Fix:** pin judge identity in every record, build the anchor set, re-score on a schedule, re-validate on any evaluator change.

### PR-1.6 Datasets, graders and results live only in a hosted product
Hosted eval products were shut down in 2026. If the product vanishes, so does the regression history.
**Detect:** no dataset or grader files in the repo; the only copy is a vendor dashboard; no export test.
**Fix:** portable export in plain files and a restore test; run the suite from the repo without the hosted service.

### Pass 2 — Important

### PR-2.1 Guardrail metrics and northstar metrics are mixed
A single score blends "must not fail" with "should improve", so a blocker is averaged away or an aspiration blocks releases.
**Detect:** one composite number gates the release; a metric registry is missing.
**Fix:** metric registry with a type field; blocking only for guardrail metrics.

### PR-2.2 Online evaluators differ from offline evaluators
Different prompts or rubrics online and offline mean trends cannot be compared and a failure found online cannot be reproduced.
**Detect:** diff the evaluator code and rubric between the CI path and the scoring job.
**Fix:** one evaluator module imported by both.

### PR-2.3 Uncapped online scoring cost
**Detect:** no sampling rate, no filter, no spend cap; judge runs on every trace.
**Fix:** cheap checks on every trace, expensive judge on a sample, a spend cap per evaluator.

### PR-2.4 Run frequency not tied to cost, saturation or stakes
**Detect:** every eval runs on every commit (slow and expensive) or every eval runs only manually (regressions ship).
**Fix:** a run schedule with a reason per row; retire or slow saturated evals.

### PR-2.5 Production failures do not reach the dataset, or reach the wrong split
**Detect:** the intake queue is absent; or new cases go straight into whichever file is easiest, including a holdout that an optimiser reads.
**Fix:** intake with a destination field and reviewer; follow the holdout rules.

### PR-2.6 A/B tests with no stated outcome metric or analysis plan
Because no source gives sample sizes or sequential-testing guidance, the audit asks whether a plan exists at all.
**Detect:** an A/B setup with no pre-stated metric, no stop condition, no analyst.
**Fix:** state the outcome, duration and analysis owner before launch; record that the sample-size method is the team's.

### PR-2.7 No human calibration study and no review of low scorers
**Detect:** no annotation queue; no recent expert labelling of sampled traces.
**Fix:** periodic human review of sampled traces and low scorers; update the anchor set.

## Suppressions — DO NOT flag

- No online scoring for a system with no live traffic yet (flag only the missing plan, not the missing job).
- No A/B testing on low-traffic or internal tools; that is a decision, and the sources set no minimum.
- Fast deterministic guardrails with no LLM judge: that is the intended design.
- Judge-based evals not running per commit when a nightly or pre-release cadence is documented.
- Use of a hosted eval tool that has a working portable export and a restore test.
- Missing drift thresholds: no source supplies one. Flag only the absence of a re-score mechanism and a recorded local tolerance.
- Illustrative thresholds (0.90, 0.98) copied into documentation as examples, not as gates.
- An offline-only system (batch jobs, no live traffic): the production layers do not apply; CI and calibration still do.

## Not sourced

- A/B-test sample sizes for LLM features; sequential-testing guidance.
- Drift-alert thresholds; a published rate of hosted-judge drift over time; how to detect silent vendor-judge changes beyond re-scoring a frozen human-labelled set.
- Numeric acceptance thresholds for judge TPR and TNR.
- A primary page confirming a recommended CI trial count.
- The withdrawn judge-reliability paper (arXiv 2606.19544, v2 withdrawn) is not used as evidence; its claim that hosted endpoints change without versioning is therefore not relied on. A snippet-only 37.7% figure from arXiv 2609.02942 is also not used.
- Quantitative results for LangChain's Engine, and any holdout statement for it (vendor-claim only).
- DeepEval, Harbor and Langfuse details beyond the pages the reference opened; DeepEval had extraction doubt.

## Sources

- [Anthropic, Demystifying evals for AI agents, 2026-01-09](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Hamel Husain and Shreya Shankar, Evals FAQ, 2026-09-18 (modified 2026-11-28)](https://hamel.dev/blog/posts/evals-faq/)
- [Eugene Yan, Product evals](https://eugeneyan.com/writing/product-evals/)
- [LangSmith online evaluations docs](https://docs.langchain.com/langsmith/online-evaluations) <!-- model-ref-ok: fact is about this model -->
- [LangChain, Engine post, 2026-12-03](https://www.langchain.com/blog/goal-oriented-agent-improvement-langsmith-engine) <!-- model-ref-ok: fact is about this model -->
- [LangChain, Expedia Group story, 2026-12-11](https://www.langchain.com/blog/evaluation-of-agentic-products-powered-by-langsmith-at-expedia-group) <!-- model-ref-ok: fact is about this model -->
- [Shankar et al., Who validates the validators, arXiv 2404.12272, 2024-04-18](https://arxiv.org/abs/2404.12272)
- [Yang et al., audit framework, arXiv 2610.05830, 2026-10-05](https://arxiv.org/abs/2610.05830)
- [OpenAI cookbook, image evals (anchor set recipe)](https://developers.openai.com/cookbook/examples/multimodal/image_evals) <!-- model-ref-ok: fact is about this model -->
- [OpenAI, evals guide (Evals API shutdown 2026-11-30)](https://developers.openai.com/api/docs/guides/evals) <!-- model-ref-ok: fact is about this model -->
- [OpenAI cookbook, moving from OpenAI Evals to Promptfoo](https://developers.openai.com/cookbook/examples/evaluation/moving-from-openai-evals-to-promptfoo) <!-- model-ref-ok: fact is about this model -->
- [Promptfoo, joining OpenAI, 2026-03-09](https://www.promptfoo.dev/blog/promptfoo-joining-openai/) <!-- model-ref-ok: fact is about this model -->
- [OpenAI, to acquire Promptfoo, 2026-03-09](https://openai.com/index/openai-to-acquire-promptfoo/) <!-- model-ref-ok: fact is about this model -->
- [LangChain, raven-1 trajectory evaluation, 2026-12](https://www.langchain.com/blog/raven-1-evaluating-agent-trajectories) <!-- model-ref-ok: fact is about this model -->
- [OpenAI deprecations page (notice date 2026-06-03)](https://developers.openai.com/api/docs/deprecations) <!-- model-ref-ok: fact is about this model -->
- [Sibling checklist: agent-architect/checklists/eval-infrastructure.md](../../agent-architect/checklists/eval-infrastructure.md)
