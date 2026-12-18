# Error Analysis Playbook

> Facts in this playbook come from `references/eval-methodology-2026-12.md` (researched 2026-12-18), section 1 (eval design process). Strength labels follow that file: `practitioner consensus` (3+ independent authors), `one author's practice`, `suggestive`, `single-result`. A one-author number is a default to start from or a question to ask, never an established threshold. Where no source gives a rule, this playbook says so.

## When to load

Load at the start of DESIGN (nothing exists yet: no taxonomy, no success criteria), at the start of BUILD when the repo has no failure taxonomy, and in AUDIT when scoring how the eval suite was derived. Load it again in CLIMB when failures keep recurring that no eval names.

## Method

1. **Write the decision and the success criteria first.** Name what the eval will decide (ship, regress, choose a model, tune). Criteria must be specific and measurable. Weak: "safe outputs". Strong: "under 0.1% of 10,000 trials flagged for toxicity by the content filter" (Claude docs example). If the use case has several dimensions (fidelity, consistency, tone, privacy, latency, price), write one criterion each. Expect to revise them in step 11.
2. **Get traces.** If the system has real traffic or real usage logs, take traces from there. If it has none (pre-launch), hand-write about 20 dimension tuples and generate synthetic inputs (see `dataset-design.md`), and label every such trace synthetic. Synthetic traces find failure modes; they cannot estimate production failure rates.
3. **Sample for review, not just at random.** If traffic is large, combine random sampling with clustering, outlier detection, stratified sampling, user feedback and classifier flags. If you do, keep some purely random traces in every batch so the clustered picks do not bias the taxonomy.
4. **Open-code the traces.** A domain expert writes a free-text note per trace and records the first failure they see. If you are the engineer, annotate at least 30 traces yourself before asking an agent to propose more; work toward about 100 diverse traces. These counts are one author pair's practice (Hamel and Shreya FAQ, 2026-09-18). Treat them as a starting default.
5. **Axial-code into a taxonomy.** Group the notes into failure categories and count traces per category. The FAQ calls this the most important step. Rank categories by count and by user impact.
6. **Check saturation.** Read another batch. If new traces still add or change categories, keep going. If they stop, stop. No source gives a trace count that guarantees saturation; record in the taxonomy document which batches you read and when the last new category appeared.
7. **Write evaluators only for failures you observed.** If a category is observed and a deterministic rule detects it, write a code check. If not, hand it to grader design (a binary judge per category). If a failure is only imagined, do not build an evaluator for it yet. Do not use generic metrics (helpfulness, coherence) or similarity scores (BERTScore, ROUGE) as quality measures; they are fine as exploration signals.
8. **Convert real failures into tasks.** Sources in order of preference: manual pre-release checks the team already runs, bug-tracker items, support-queue failures. Prioritise by user impact. If the suite has fewer than 20 tasks, start with 20-50 from real failures (Anthropic, 2026-01-09: early effect sizes are large, so small samples suffice, and waiting makes evals harder).
9. **Run the well-posed test on each task.** If two domain experts independently reach the same pass/fail verdict, keep the task. If they do not, rewrite the task or the rubric. Ship a reference solution that passes every grader. If a task scores 0% across many trials, suspect the task or grader before the agent (Anthropic's worked example: a task failed because the spec omitted a filepath the tests assumed).
10. **Balance the set.** For each behaviour, include cases where it should occur and cases where it should not. If the failure is over-refusal or over-triggering, pair harmful and benign prompts and measure both rates.
11. **Check construct validity.** Ask whether the metric measures the thing you care about. Example from Anthropic's safety-eval post (2026-11-13): refusal is the wrong construct for self-harm conversations; use an "appropriate response rate" scored by a domain rubric. If you cannot state the construct in one sentence, fix that before building.
12. **Treat the rubric as living.** Grading outputs reshapes the criteria (Shankar et al., 2024-04-18, qualitative study). If you revise a rubric, re-grade a sample of already-graded traces under the new version and record the rubric version beside the grades.
13. **Write the eval before the fix.** If you are changing behaviour, write the eval first and confirm it fails on the current version (LangChain, 2026-11-09, one worked example). Change one behaviour at a time. Compare per example, not only on the average. Do not chase 100% if reaching it means overfitting.
14. **Preregister.** Before the first scored run, write down the main metrics, the slices you will report and the pass thresholds (Anthropic safety post, 2026-11-13). If you add a slice later, mark it exploratory.
15. **Schedule refresh.** Default from one author pair: at least 100 fresh traces every 2-4 weeks plus 10-20 outlier traces weekly; minimum viable after any significant change is 20-50 outputs reviewed for about 30 minutes. Ask instead: how fast does traffic or the system change? Refresh at that pace.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| 20-50 tasks from real failures | Size of a first agent eval set | [Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09 | One org's guidance; reasoning: large early effects |
| at least 30 self-annotated traces, about 100 diverse traces | Start of error discovery | [Hamel and Shreya FAQ](https://hamel.dev/blog/posts/evals-faq/), 2026-09-18 (modified 2026-11-28) | One author pair's practice, widely taught |
| 20-50 outputs, 30 minutes | Minimum viable review after a change | same FAQ | One author pair's practice |
| 100+ fresh traces every 2-4 weeks; 10-20 outliers weekly | Refresh cadence | same FAQ | One author pair's practice |
| Two experts agree on pass/fail | Well-posed task test | Anthropic, 2026-01-09 | One org's guidance |
| 0% pass@100 usually means a broken task or grader | When to doubt the task, not the agent | Anthropic, 2026-01-09 | One org's guidance, one worked example |
| Three issues caused over 60% of problems; date handling 33% to 95% after targeted tests | Why counting categories pays off | [Hamel field guide](https://hamel.dev/blog/posts/field-guide/), 2025-03-24 | Self-reported, one client |
| under 0.1% of 10,000 trials flagged | Example of a measurable criterion | [Claude docs: define success](https://platform.claude.com/docs/en/test-and-evaluate/define-success), undated | Illustrative example only |

## Where sources disagree

- **Where evals start.** Hamel and Shreya: error analysis on traces first, evaluators later. OpenAI ([best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices), undated) and the Claude docs: define objectives, criteria and metrics first. Shankar et al. (2024-04-18) show criteria drift as outputs are graded; the Claude docs do not mention drift. Default in this skill: write provisional criteria (step 1), run error analysis, then revise the criteria and version them, because that is the only order consistent with all three sources.
- **Volume versus quality.** Claude docs ([develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), undated): many automatically graded questions with somewhat lower signal beat a few hand-graded ones. Anthropic (2026-01-09) and Hamel stress unambiguous, expert-verified tasks and reading transcripts. Default in this skill: start with the small expert-verified set (steps 8-9) and add volume only for failure modes already confirmed, because the sources come from different eras and audiences and the small set protects against a broken grader.
- **Who owns labels.** Hamel: one principal domain expert (usually one, maybe two) is the final authority ([llm-judge guide](https://hamel.dev/blog/posts/llm-judge/), 2024-10-29, modified 2026-09-01); the FAQ prefers one domain expert over outsourced labeling and keeps error analysis in-house. LangChain ([2026-12-04](https://www.langchain.com/blog/citizen-evaluator-developer)): subject experts define good and bad, engineers build evaluators. Anthropic: a dedicated evals team, with PMs, CSMs and sales contributing tasks by pull request. Default in this skill: one named expert owns the label decision per domain, and others contribute tasks, because unowned labels were the common failure and the sources agree that engineers are not a proxy for the expert.

## Build artifacts

BUILD mode writes, in the repo's own stack and docs location (detect where docs, fixtures and eval code already live and reuse them):

- **Success-criteria document.** One row per criterion: statement, measurement method, threshold, decision it feeds, owner, version. Mark thresholds that are provisional.
- **Failure-taxonomy document.** One entry per category: name, definition, two or three example trace IDs, count, date of last new example, detector type (code, judge, human), status. Include a review log: batches read, trace IDs, date, and whether the batch added a category.
- **Open-coding sheet.** A file (csv, jsonl or the repo's annotation store) with trace ID, reviewer, free-text note, first failure, category. Keep it append-only.
- **Task backlog from real failures.** Each task records its source (bug ID, support ticket, pre-release check), user-impact rank, reference solution location, and the two expert verdicts.
- **Rubric changelog.** Rubric version, date, reason, and the re-graded sample ID list.
- **Preregistration record.** Metrics, slices, thresholds, and the date written, committed before the first scored run.
- **Review tool, only if none exists.** A minimal viewer that shows one trace with a note field. A script that prints traces to a file is enough; do not add a platform.

## Audit findings

### Pass 1 — Critical

### EA-1.1 Evaluators built without error analysis
Metrics were chosen from a menu (helpfulness, coherence, similarity scores) or imagined, not derived from observed failures. Detect: ask where each evaluator came from; look for a taxonomy or notes file; grep eval code for generic metric names (`helpfulness`, `coherence`, `rouge`, `bertscore`). Fix: run steps 2-7 on real traces and replace or relabel evaluators so each maps to a counted failure category.

### EA-1.2 No written, measurable success criteria
Nobody can state what number would make the team ship or stop. Detect: read the README, design docs and eval config for thresholds with a stated decision; "good quality" is not a criterion. Fix: step 1, one criterion per dimension, with threshold and decision.

### EA-1.3 Tasks are not well-posed
Tasks have ambiguous specs, no reference solution, or tests that assume things the prompt never states. Detect: look for a reference solution per task; sample 5 tasks and ask whether two experts would agree on the verdict; look for tasks with a 0% pass rate that nobody investigated. Fix: step 9; fix the task or grader before reporting the agent's score.

### EA-1.4 No named label owner
Labels are written by whoever is nearest, usually the developer, or outsourced. Detect: ask who decides a disputed label and who wrote the last 50. Fix: name one domain expert as the final authority; keep error analysis in-house.

### Pass 2 — Important

### EA-2.1 Taxonomy is a list, not counts
Categories exist but have no counts, no review log and no saturation record. Detect: read the taxonomy for per-category counts and a date of last new category. Fix: steps 5-6.

### EA-2.2 Criteria drift unmanaged
The rubric was edited but earlier grades were not re-checked, so scores before and after the edit are not comparable. Detect: git history of rubric files against stored result files; is the rubric version recorded with each score? Fix: step 12.

### EA-2.3 Real failures never become tasks
Bug-tracker items, support complaints and manual pre-release checks live outside the eval set. Detect: sample 10 recent bugs and search the dataset for each. Fix: step 8, and add a standing rule that each fixed production failure adds a task.

### EA-2.4 Construct mismatch
The metric measures a proxy (refusal rate for a harm topic, exact string match for an open answer). Detect: for each metric, ask what a high score would mean for the user and whether a bad outcome could score high. Fix: step 11; replace the proxy or add the paired measure.

### EA-2.5 Metrics, slices and thresholds chosen after seeing results
Detect: commit order, whether any record predates the first scored run. Fix: step 14; mark post-hoc slices exploratory.

### EA-2.6 Eval written after the fix, never seen failing
Detect: for recent fixes, check whether the new eval case existed and failed on the parent commit. Fix: step 13.

### EA-2.7 Error analysis done once
Taxonomy is older than the last significant change to the system or traffic. Detect: taxonomy date against release history. Fix: step 15.

## Suppressions — DO NOT flag

- A prototype with no users has no production traces to sample. Synthetic traces labelled as such satisfy step 2; flag only a missing label on them.
- A system whose output is deterministic needs ordinary tests, not a taxonomy of failure modes.
- A first eval set of 20-50 tasks is the sourced starting size; do not flag it as small (flag it only if every task is synthetic and the system has traffic).
- A solo developer who is also the domain expert satisfies EA-1.4; the finding is about unowned labels.
- Provisional thresholds clearly marked provisional satisfy EA-1.2.
- Not building an evaluator for a failure that was never observed is correct, not a gap.

## Not sourced

- No source gives a rule for how many dimensions a suite should have beyond one evaluator per failure mode.
- No source gives a trace count that guarantees saturation; "stop when new traces stop changing the taxonomy" is the only criterion.
- The counts here (30, 100, 100 per 2-4 weeks) are one author pair's practice; no independent source confirms them. Other sources agree only that reading traces comes first.
- No source states how often criteria drift or how large the effect is; the evidence is a qualitative study.
- No source gives a rule for choosing between criteria-first and error-analysis-first beyond the disagreement above.

## Sources

- [Hamel Husain and Shreya Shankar, Evals FAQ](https://hamel.dev/blog/posts/evals-faq/), published 2026-09-18, modified 2026-11-28
- [Hamel Husain, Field guide to rapidly improving AI products](https://hamel.dev/blog/posts/field-guide/), 2025-03-24
- [Hamel Husain, Creating an LLM judge](https://hamel.dev/blog/posts/llm-judge/), 2024-10-29, modified 2026-09-01
- [Shankar et al., Who Validates the Validators? (arXiv 2404.12272)](https://arxiv.org/abs/2404.12272), 2024-04-18
- [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13
- [Claude docs, Define success criteria](https://platform.claude.com/docs/en/test-and-evaluate/define-success), undated
- [Claude docs, Develop test cases](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), undated
- [OpenAI, Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices), undated
- [LangChain, What is eval-driven development](https://www.langchain.com/blog/what-is-eval-driven-development), 2026-11-09
- [LangChain, Citizen evaluator](https://www.langchain.com/blog/citizen-evaluator-developer), 2026-12-04
