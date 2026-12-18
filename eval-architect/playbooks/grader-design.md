# Grader Design Playbook

> Facts in this playbook come from `references/eval-methodology-2026-12.md` (researched 2026-12-18): section 3 (grader design), plus the labelling, split and statistics parts of sections 2, 4 and 5 that bear on graders. Strength labels follow the reference: `strong` (several independent sources or a controlled study), `suggestive`, `single-result` (one benchmark, org or paper), `practitioner consensus` (3+ independent authors), `one author's practice`, `vendor-claim`. A `single-result` or `one author's practice` item is a default or a question to ask, never an established fact. Where the reference says no source gives a rule, this playbook says so and tells you to set the number from the decision at hand.

## When to load

Load when the work is choosing or building graders: any eval needs a pass/fail or score decision, an LLM judge exists or is proposed, a judge's numbers are being questioned, or a judge's model or prompt is about to change. Load in BUILD for the grader and calibration files, in AUDIT to score an existing grader layer, in CLIMB before trusting a score the loop optimises. Agent-specific grading (environments, trajectories, simulated users) is in `agent-evals.md`.

## Method

1. **Write graders only for failures you have observed.** Start from error analysis on real traces, not from a menu of generic metrics. Generic scores (helpfulness, coherence) and similarity scores (BERTScore, ROUGE) are exploration signals, not quality measures. If no failure taxonomy exists yet, stop and build one first; a grader for an imagined failure has nothing to be calibrated against.
2. **Pick the cheapest reliable grader per criterion, in this order: code, trained classifier, LLM judge, human.**
   - If a deterministic rule decides the criterion (string or regex match, schema check, fail-to-pass tests, static analysis, state or tool-call verification), use code. If valid answers vary so much that the rule would be brittle, go to the next rung.
   - If you have enough labelled data and the failure is learnable, a fast classifier (e.g. BERT-style, logistic regression) can serve as an evaluator. Validate it exactly as you would a judge (step 6).
   - If neither works, use an LLM judge, built per steps 5-9.
   - Use humans to calibrate judges and for what automation cannot score (the voice guide names pacing and prosody). Code, not the judge, computes rates, roll-ups and thresholds.
3. **Separate gating graders from rubric judges.** A gating grader is a non-negotiable pass/fail check; any failure fails the item and is never averaged away. A rubric judge scores graded quality dimensions. If a requirement would be a disaster to miss (safety, authorisation, money, a hard format contract), make it gating. If you are tempted to put it in a weighted composite, make it gating instead.
4. **Binary per criterion; partial credit by counting binary sub-checks.** If a task has several parts, split it into binary sub-checks (e.g. "4 of 5 expected facts present") and report the count. If a stakeholder asks for a 1-5 or 1-10 scale, offer a pass rate over sub-checks. Reserve pairwise comparison for subjective qualities (step 12). Do not build weighted composites; use pass-all over the gating set.
5. **Get expert labels with critiques.** One principal domain expert (not a developer proxy) labels a diverse set pass/fail and writes a critique for each, detailed enough that a new employee could follow it. Start around 30 examples and add until new failure modes stop appearing. Fix obvious label errors, then re-review. If two experts disagree, rethink the criterion before building a judge (grader-to-expert agreement should approach expert-to-expert agreement).
6. **Split, then freeze, then test once.**
   - Use a train split for few-shot critiques, a dev split to iterate, a test split touched once. Hamel/Shreya's default is 10-20% / 40-45% / 40-45; Eugene Yan's is about 75% dev / 25% test. Both are one author's practice. Their target is 30-50 Pass and 30-50 Fail examples in each of dev and test, and 100-200 labelled per failure mode.
   - Iterate the prompt against dev. Freeze it. Run test once. If test falls well below dev, you overfit dev: collect more labels, do not re-tune on test.
   - If failures are rare, check the count of failures in each split, not the row count. Raw agreement can look high while the judge misses every failure.
7. **Report TPR and TNR separately, each with a 95% lower bound.** There is no sourced acceptance threshold. Set the minimum from the decision: if a missed failure is costly, set a TPR floor; if false alarms waste reviewer time or block releases, set a TNR floor. Write the chosen floor and the reason next to the result.
8. **Correct the estimated failure rate with the judge's TPR and TNR** before reporting a rate to anyone. If you compare several models, calibrate per model or test that the calibration transfers; one study (`single-result`, theory plus one case) shows that calibration shared across compared models can flip a comparison with high apparent confidence. Report the corrected rate with its interval, not the raw judge output.
9. **One judge per failure mode, with only the context it needs.** Do not build one judge for overall quality. Give each judge the minimum input; test removing context (ablation) rather than adding it. Start with a capable judge, then try cheaper ones against the same human labels and keep the cheapest that passes your floors.
10. **Choose the judge model deliberately.** If the judge would be the model under test or its family, use a different model by default (see disagreements). If the judge is weaker than the model under test, do not rely on it without a human-labelled calibration set: a measured case shows a model judge scoring a stronger model's tasks about 0.2 (of 1) higher than a human did (`single org`).
11. **Constrain and validate judge output, and give it an exit.**
    - Fix the output format (e.g. "output only the label"), define scale endpoints, wrap candidate text in delimiter tags, and have code reject any reply that does not parse.
    - Add an "Unknown" option so the judge need not guess; route Unknown to human review.
    - **Fail loudly:** flag and exclude a broken item and count it; never silently score it or drop it. Alert on parse failures and judge errors; a rising parse-failure rate is a result.
12. **Control judge biases.** Known biases: position, verbosity, self-enhancement (favouring own-family output), score inflation, and failure to lower scores for perturbed answers. For pairwise grading, swap the order and require the same winner, else record a tie; allow ties; wrap options in neutral tags. Check length and position effects on your own labelled data. Re-grade a sample with a different model or rubric; if conclusions change, the grader is the problem. Blind graders to design metadata (which arm is the treatment).
13. **Re-validate on any change.** If the judge model, its prompt, the rubric, the parser or the provider's hosted version changes, re-run the test split and compare TPR/TNR to the stored report. Keep a frozen human-labelled anchor set and re-score it on a schedule; it is the only sourced way to notice silent drift. Treat the rubric as a living document: after each revision, re-grade a sample, because criteria drift as people see outputs.
14. **Juries: measure error dependence first.** If you consider several judges, label a set, check whether they err on the same items, and compare the jury to the best single judge. If errors are correlated, a jury adds little (`single-result`). If you have no measurement, use one calibrated judge per failure mode.
15. **Outcome vs transcript.** Grade the outcome (end state, the artifact) with code where possible. Add transcript graders only for constraints (turn limit, tone, groundedness). Do not grade the path unless the path is the requirement; see `agent-evals.md` for trajectories.
16. **Preserve a scoring record.** Every stored score carries grader id, grader version, judge model identifier, prompt hash and the calibration report it relies on.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| About 30 labelled examples to start a judge | First expert-labelled set before the first judge draft | Hamel Husain, LLM-judge guide (2024-10-29, modified 2026-09-01) | one author's practice |
| 100-200 labelled per failure mode | Calibration set size for a judge | Hamel/Shreya evals FAQ (2026-09-18, modified 2026-11-28) | one author pair's practice |
| 30-50 Pass and 30-50 Fail per dev and test split | Minimum class counts for judge validation | Same FAQ | one author pair's practice |
| 10-20 / 40-45 / 40-45 % (train/dev/test) | Split for judge validation | Same FAQ | one author pair's practice |
| About 75 / 25 % (dev/test) | Alternative split | Eugene Yan, Product evals in three simple steps (2025-11-23) | one author's practice |
| Above 90% agreement in about 3 iterations | What one project reached with critique few-shots | Hamel guide; field guide (2025-03-24) | one project, self-reported; the 15-20% gain claim is the author's own estimate |
| 95% lower bound on kappa, TPR and TNR (an example field, no values reported) | How to report calibration | Expedia via LangChain (2026-12-11) | one org, self-reported, "directional" |
| Human kappa can be as low as 0.2-0.3; humans can miss up to 50% of defects | Why "beats human recall and consistency" is a valid bar | Eugene Yan (2025-11-23) | one author; his bands (0.4-0.6 substantial, above 0.7 excellent) are his gloss, not a standard |
| Strong judges above 80% agreement with humans, matching human-human | Why LLM judges are usable at all | Zheng et al., arXiv 2306.05685 (2023-06-09, rev. 2023-12-24) | strong, well replicated; judge bias list comes from here |
| Position bias in 50% and 70% of comparisons (two older judges); more than 90% prefer the longer answer in some setups; self-enhancement +10% and +25% win rate; a weak model scored 4.7 vs human 2.9 | Magnitudes that justify swap-order and length checks | Eugene Yan, LLM-evaluators survey (2024-08-18); numbers belong to the cited papers | older judge models, treat as order of magnitude |
| Judge scored a stronger model's tasks about 0.2 (of 1) higher than a human | Leniency toward stronger models | METR Q4 2026 capability update (2026-11-20) | single org |
| Rubric-only classifiers predict judge output with non-trivial accuracy | Why a judge's verdict may encode rubric phrasing | Bagaria et al., arXiv 2609.02942 (2026-08-31, EMNLP 2026) | single-result, abstract-level |
| Judge upgrades are not interchangeable; juries add little under correlated errors | Why to re-validate and why juries are not a free fix | Yang et al., arXiv 2607.08535 (2026-07-09) | single-result |
| Pairwise generally beat direct scoring; the exception was weaker on factual consistency for one of two judge models (gpt-3.5-turbo 0.45 vs 0.49; gpt-4-turbo pairwise was slightly higher) | When pairwise is the better format | Eugene Yan citing Liu et al. (2024-08-18) | cited work, one author's survey <!-- model-ref-ok: measurement is about these judge models --> |
| ADK defaults: tool-trajectory exact match 1.0, response match (ROUGE-1) 0.8 | Example of brittle default thresholds | Google ADK evaluate docs (undated, adk.dev/evaluate) | vendor docs; defaults, not recommendations |

## Where sources disagree

**Same-model vs different-model judge.** The Hamel and Shreya FAQ says using the same model "is usually fine" as judge (the Hamel judge guide instead recommends "the most powerful model I can afford"). Claude docs call a different model "generally best practice", Anthropic's safety-evaluation post says use a model other than the one tested, and Expedia uses a different family at least one tier above the agent. Inspect's site states that a model-graded scorer uses the model under evaluation unless a grader is bound.
Default in this skill: a different model from the one under test, because self-preference is a measured bias and a different grader costs little; accept the same model only with a passing test-split calibration and a low-stakes use.

**Binary vs graded.** For binary: Hamel/Shreya (Likert gives inconsistent adjacent differences and middle-value bias), Eugene Yan, LangChain, Anthropic's safety post (atomic binary criteria), OpenAI best-practices (pairwise or pass/fail). For graded: Anthropic's roadmap (2026-01-09) says use partial credit for multi-part tasks; OpenAI's image recipe uses 0-5 rubric dimensions; Claude docs use a 1-5 tone grader; Dong et al., arXiv 2611.13541 (2026-11-10, `single-result`) argue pass/fail discards ranking information near saturation.
Default in this skill: binary per criterion, with partial credit by counting passed binary sub-checks, because several sources reach this reconciliation and it keeps each criterion calibratable.

**Outcome vs trajectory.** Anthropic's roadmap says grade the outcome, not the path (a rigid step check failed an agent that found a better route). Hamel's FAQ and ADK want trajectory metrics for diagnosis, and ADK's default `tool_trajectory_avg_score` is exact match at 1.0.
Default in this skill: grade the outcome and use the trajectory for diagnosis and constraint checks.

**Jury vs single judge.** Anthropic's roadmap lists multi-judge consensus; Eugene Yan cites a panel beating a single strong judge at one seventh the cost (older work); Yang et al. find little gain under correlated errors.
Default in this skill: one calibrated judge per failure mode; add a jury only after measuring error dependence on labelled data, because the gain is unproven when members share errors.

**How much calibration.** Hamel/Shreya want 100-200 labels per failure mode; Anthropic wants grader-to-expert agreement near expert-to-expert; Expedia's evaluator-card example includes 95% lower bounds on kappa, TPR and TNR (an example field, no values reported).
Default in this skill: size the labelled set from the decision, report lower bounds, and compare to expert-to-expert agreement; no source gives a pass number.

## Build artifacts

BUILD mode writes these, in the repo's own language and test framework. First detect what exists (an eval library, a test runner, a judge helper, a prompts directory, a dataset format) and extend it; do not add a second framework.

- **Grader registry:** one entry per criterion with id, type (code, classifier, judge, human), gating or rubric, and the failure mode it covers. Gating graders live in a separate list that the runner treats as pass-all.
- **Code graders:** pure functions over the outcome (state, artifact, parsed output) with unit tests including known-bad and known-good fixtures.
- **Judge prompt file per failure mode:** criterion text, delimiter tags, constrained output format, an Unknown option, few-shot critiques drawn only from the train split.
- **Labelled calibration set per failure mode:** records with input, output, expert label, written critique, split (train/dev/test), labeller, date. Test rows are marked frozen and the runner refuses to tune on them.
- **Calibration report per judge:** TPR and TNR with 95% lower bounds, dev and test numbers, counts of Pass and Fail per split, the floors chosen and why, judge model identifier, prompt hash, date. Stored beside the judge file.
- **Judge runner:** calls the judge, parses strictly, counts and surfaces parse failures and Unknown, retries on transport errors only, never converts failures to a score.
- **Rate computation module:** applies the TPR/TNR correction and the interval, separate from the judge call.
- **Order-swap harness** for any pairwise grader, with tie handling.
- **Evaluator card** per judge: description, inputs, limitations, calibration status.
- **Anchor set and re-score job:** a frozen labelled subset re-scored on a schedule and on any judge change, comparing against the stored report.
- **Result record schema:** grader id and version, judge model identifier, prompt hash, calibration report reference on every stored score.

## Audit findings

### Pass 1 — Critical

### GR-1.1 LLM judge with no human-labelled calibration set
What is wrong: the judge's verdicts are trusted because the prompt reads well. Detect: find judge prompts (grep for rubric, "grade", "score", "you are evaluating"); look for a labelled file, a calibration report, any TPR/TNR; ask who labelled and when. Fix: have the domain expert label per step 5 and produce the report in step 7.

### GR-1.2 Agreement reported as one number, not TPR and TNR
What is wrong: raw accuracy or agreement hides a judge that passes everything when failures are rare. Detect: read the calibration doc or notebook; check the class balance of the labelled set and whether both rates appear. Fix: report TPR and TNR separately with lower bounds, and state the floor tied to the decision.

### GR-1.3 Judge tuned and scored on the same data
What is wrong: no dev/test split, or the test split was used to iterate. Detect: check for split columns, git history of the judge prompt against the label file, repeated runs of the test set in logs. Fix: re-split, freeze the prompt, and collect fresh test labels if the old test set is spent.

### GR-1.4 Judge failures silently scored or dropped
What is wrong: unparseable replies default to pass, zero or are skipped, so rates move without a signal. Detect: read the parsing code for broad try/except, defaults and filters; look for a counter of invalid replies. Fix: validate strictly, add an Unknown path, exclude and count broken items, alert on the rate.

### GR-1.5 Non-negotiable requirements averaged into a composite
What is wrong: a safety, authorisation or contract check is a weighted component, so other dimensions can compensate. Detect: grep for weights and composite scores; list the requirements that must never fail and see whether any can be outvoted. Fix: move them to gating graders with pass-all.

### GR-1.6 Judge model, prompt or rubric changed without re-validation
What is wrong: scores moved after a model swap, prompt edit or provider update and nobody re-ran calibration. Detect: git log on judge files against dates of calibration reports; check whether the model identifier is stored with scores; ask when the anchor set was last re-scored. Fix: step 13, and a CI check that fails if a judge file changes without a newer calibration report.

### Pass 2 — Important

### GR-2.1 One holistic judge for overall quality
What is wrong: a single prompt scores "quality" across many concerns, so a score change cannot be attributed. Detect: judge prompts with several criteria or a 1-5 overall score. Fix: one binary judge per observed failure mode with minimal context.

### GR-2.2 Scalar scales and weighted composites as the headline
What is wrong: Likert scores with inconsistent adjacent steps and middle-value bias; composites that hide trade-offs. Detect: grep for 1-5, 1-10, weighted sums. Fix: binary criteria with sub-check counts (step 4). Do not flag exploration-only metrics.

### GR-2.3 Judge output unconstrained, no Unknown exit
What is wrong: free-text replies parsed by regex, and a forced guess where the evidence is missing. Detect: read the prompt tail and the parser. Fix: constrained format, delimiters, explicit Unknown, human routing.

### GR-2.4 Judge weaker than, or same family as, the model under test, with no calibration
What is wrong: leniency toward stronger models and self-preference inflate scores. Detect: compare the judge model setting with the model under test and any upgrade history. Fix: a different, at-least-as-capable judge, or a human-labelled calibration set that covers outputs of the current model under test.

### GR-2.5 Pairwise grading without order swap or tie handling
What is wrong: position and length bias decide outcomes. Detect: look for a single-order call and a forced winner. Fix: swap, require agreement, else tie; check length correlation on labelled data.

### GR-2.6 Jury assumed independent
What is wrong: several judges are averaged on the premise that errors cancel. Detect: multi-judge configs with no measurement of shared errors. Fix: measure error dependence on labelled data before paying for a jury.

### GR-2.7 Failure rate reported uncorrected, or calibration shared across compared models
What is wrong: judge error is treated as zero, or one calibration is applied to every compared model. Detect: read the reporting code for TPR/TNR use. Fix: step 8.

### GR-2.8 Labels owned by developers, or one labeller with no agreement check
What is wrong: developer opinion stands in for the domain expert and nothing shows whether experts agree. Detect: ask who labelled; look for a second labeller on any subset. Fix: name a principal domain expert, double-label a subset, resolve disagreement by sharpening the criterion.

### GR-2.9 Rubric edited without re-grading
What is wrong: criteria drift as outputs are seen, yet old and new scores are compared. Detect: git history of rubric files against baseline files. Fix: re-grade a fixed sample after each revision and re-baseline.

## Suppressions — DO NOT flag

- Deterministic code graders on deterministic outputs: no judge, so no calibration finding.
- Generic or similarity metrics used only as exploration signals and not as pass/fail or release gates.
- A same-model judge with a passing test-split calibration, used for low-stakes triage where humans review every flagged item (flag GR-2.4 only when the judge gates a release).
- A graded score used for a stated ranking purpose when it is derived from counted binary sub-checks.
- A jury used with measured, low error dependence.
- Missing TPR/TNR floors on a prototype under one week old with calibration on the roadmap.
- Pairwise graders that already swap and tie.
- An exact-match tool-sequence check where the sequence itself is the requirement (see `agent-evals.md`).

## Not sourced

- No numeric acceptance threshold for judge TPR or TNR exists in any source opened; Hamel and Anthropic both avoid one. Set it from the decision.
- The reference says to correct the estimated failure rate with TPR/TNR but gives no formula. The textbook estimator for a rate measured by an imperfect binary classifier (Rogan-Gladen) is: true failure rate = (observed failure rate + TNR - 1) / (TPR + TNR - 1), with "failure" as the positive class. This is standard statistics supplied by this skill, not a finding of the sweep. It is unstable when TPR + TNR is close to 1 and can fall outside 0-1 on small samples, so test your implementation on synthetic data with known rates and carry the uncertainty in TPR and TNR into the interval.
- No rule for how many dimensions a suite should have beyond one evaluator per failure mode.
- No sourced rate of hosted-judge drift over time, and no drift-alert threshold; re-scoring a frozen human-labelled set is the only detection method sourced.
- No rule for stratified allocation of labelled rows.
- arXiv 2606.19544 (judge reliability across 21 judges) is not used: its later version is marked withdrawn by arXiv administrators.
- The 37.7% reversal figure for arXiv 2609.02942 and OpenAI reinforcement-fine-tuning guidance on smooth scores were seen only in search snippets and are not used.

## Sources

- [Hamel Husain and Shreya Shankar, evals FAQ](https://hamel.dev/blog/posts/evals-faq/), published 2026-09-18, modified 2026-11-28
- [Hamel Husain, LLM judge guide](https://hamel.dev/blog/posts/llm-judge/), 2024-10-29, modified 2026-09-01
- [Hamel Husain, field guide](https://hamel.dev/blog/posts/field-guide/), 2025-03-24
- [Eugene Yan, Product evals in three simple steps](https://eugeneyan.com/writing/product-evals/), 2025-11-23
- [Eugene Yan, LLM-evaluators](https://eugeneyan.com/writing/llm-evaluators/), 2024-08-18
- [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13
- [Claude docs, develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), undated
- [OpenAI, evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices), undated
- [OpenAI, image evals](https://developers.openai.com/cookbook/examples/multimodal/image_evals), undated
- [LangChain, evaluation at Expedia Group](https://www.langchain.com/blog/evaluation-of-agentic-products-powered-by-langsmith-at-expedia-group), 2026-12-11
- [Google ADK, evaluate](https://adk.dev/evaluate/), undated
- [Inspect scorers](https://inspect.aisi.org.uk/model-graded.html), undated
- [METR, Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/), 2026-11-20
- [Zheng et al., arXiv 2306.05685](https://arxiv.org/abs/2306.05685), 2023-06-09
- [Shankar et al., Who Validates the Validators, arXiv 2404.12272](https://arxiv.org/abs/2404.12272), 2024-04-18
- [Yang et al., arXiv 2607.08535](https://arxiv.org/abs/2607.08535), 2026-07-09
- [Fiedler, arXiv 2605.06939](https://arxiv.org/abs/2605.06939), 2026-05-07
- [Bagaria et al., arXiv 2609.02942](https://arxiv.org/abs/2609.02942), 2026-08-31
- [Dong et al., arXiv 2611.13541](https://arxiv.org/abs/2611.13541), 2026-11-10
