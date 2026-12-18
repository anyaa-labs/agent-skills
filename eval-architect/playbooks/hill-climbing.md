# Hill-Climbing Playbook

> Provenance: every fact here comes from `references/eval-methodology-2026-12.md` (researched 2026-12-18), mainly section 5 (eval hill climbing), plus sections 2, 3, 4 and 8 where noted. Strength labels follow the reference: `strong`, `suggestive`, `single-result` for empirical claims; `practitioner consensus` or `one author's practice` for method claims; `vendor-claim` where a vendor describes its own product; `synthesis` where the reference says the sentence is its own. A `single-result` or `one author's practice` item is a default or a question to ask, never an established fact. Re-open a page before quoting a number verbatim: the reference was built from extractions, not raw HTML.

## When to load

Load when the user wants to improve a score against an existing eval set (CLIMB mode), when an optimiser (human, prompt-evolution tool or coding agent) will edit prompts, tools, skills or harness against evals, when the audit target has an eval set that is used for tuning, or when a score "keeps going up" and nobody can say if the product is better. Do not load for first-time dataset design; that is an earlier stage.

## Method

1. **Freeze the starting state.** Record the dataset version, grader versions, judge model/version and the code/prompt revision. If any are missing, stop and write them down first; a climb without a recorded baseline cannot show a gain (the sibling checklist covers baselines).
2. **Split before the first edit.** Partition cases into an optimisation set (the optimiser may read, fail on and fix these) and a holdout (never seen by any optimiser, human or automated). The holdout distribution should match the existing evals (LangChain, 2026-04-08, `one org's practice, vendor blog`). Baseline both before any change.
   - If the eval is categorised (failure mode, feature), split per category. If it is small or has no categories, use one global split. Whether per-category or global is better is unresolved in the sources (see disagreements).
   - If there are too few cases for a split to be meaningful, say so and keep the holdout anyway; a tiny holdout still catches a large gap. There is no sourced minimum size.
3. **Protect regressions.** Cases that already pass become protected regression tests. Run them on every iteration. A failure there triggers close inspection before anything else (LangChain; Anthropic roadmap).
4. **Run the full optimisation set with repeated trials.** Several trials per case where the agent is non-deterministic. No source gives a trial count; choose by cost and report the spread (statistics are in the eval-design stage).
5. **Read traces, not scores.** Subject-matter experts read transcripts including tool calls and intermediate results (Anthropic, 2026-12-07). Read what the agent leaves unsaid: many redundant calls point to a pagination or token-limit problem, many invalid-parameter errors point to unclear tool descriptions (Anthropic, 2025-09-11).
6. **Cluster failures by root cause and count.** Fix the most common mode first, not the most recent case (Anthropic, 2026-12-07).
   - If the top cluster is a label or grader error rather than agent behaviour, fix the case or grader, bump the dataset version, and re-baseline. Do not "fix" the agent to satisfy a wrong label.
   - If two clusters tie, take the one with higher user impact.
7. **One targeted change per iteration** (LangChain). Patch the primitive that owns the failure: system prompt, a tool description, a skill, or harness code. If you must change two things, run them as separate iterations so the ledger can attribute the effect.
8. **Rerun the full optimisation set and the protected regression cases.** Compare per case, not only in aggregate; check for overwritten behaviour (LangChain, 2026-11-09).
   - If the optimisation set rises and a regression case fails, revert or repair before continuing.
   - If it rises and nothing regresses, keep the change and continue. The holdout is not run here; it runs only at the checkpoints fixed in step 9.
9. **Read the holdout sparingly.** Run it on a schedule you set in advance (for example before each release, or every N iterations), not after every edit. Every read leaks a little; unlimited reads turn the holdout into a validation set (see step 13).
   - If the holdout moves with the optimisation set, accept the change.
   - If the optimisation set rises and the holdout is flat or falls, suspect overfitting: have a human review the diff for instructions that only encode optimisation cases. Revert the change; do not tune against the holdout to close the gap.
10. **Append one ledger row** per iteration: change, optimisation score, protected-regression result, holdout score if read, cost, decision.
11. **Graduate and prune.** A capability eval (starts at a low pass rate, "a hill to climb") that reaches a high pass rate graduates into the regression suite, where a drop signals breakage (Anthropic roadmap). Suites should not grow monotonically: prune evals that are saturated and no longer informative (LangChain), or make them harder while preserving the construct (Anthropic safety post). If a saturated judge-based eval is medium-cost, run it about every 2 weeks or retire it; if high-stakes, run it before each release (Hamel/Shreya FAQ, `one author pair's practice`).
12. **Stop.** No source gives a universal stopping rule. Anthropic: teams may set a budget and stop rule up front (claude.com hill-climbing article). Hamel: stop error discovery at theoretical saturation. LangChain: a perfect score is not always the target. Synthesis (the reference's own sentence, not a source claim): stop when the holdout stops moving, the budget is spent, or the remaining failures are label or grader errors. Write the rule and the budget into the ledger header before iteration 1.
13. **If an automated optimiser or an agent edits the system**, add these controls, because shortcuts are found that nobody predicted (see Audit findings HC-1.2):
    - Keep the grader source, fixtures, expected outputs and labels outside anything the optimiser can read or execute.
    - A scoring endpoint that returns a number per submission leaks labels. Cap submissions, or return coarse or noised feedback. The study did not test a cap; it reports that caps would only suppress these hacks at very aggressive limits (for example about 10 submissions across hundreds of hours).
    - Give a reflective prompt optimiser separate train, validation and test sets. Omitting the validation set makes the tool reuse the train set, which allows overfitting by design. Keep the test set out of both.
    - Inspect high-scoring runs by hand. On any detected hack, score that run zero, patch the exploit in the scoring function, and recheck (METR Q4 2026 update). Do not rely on punishing the behaviour; it may push it toward subtler forms.
    - After the climb, test the winning change on a dataset the optimiser never touched; a win on one distribution may not transfer.
14. **Refresh the holdout.** Rotate fresh production failures into a rolling discovery set (OpenAI voice guide) and, when you do, rebuild the optimisation/holdout split with a new dataset version rather than editing in place.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| Optimiser-vs-holdout gap | The overfitting signal: optimisation rises, holdout flat | LangChain 2026-11-09 and 2026-04-08; DSPy docs; Anthropic hillclimb article 2026-12-07 | practitioner consensus on the principle; no sourced gap threshold |
| 10-20% / 40-45% / 40-45% split (few-shot / dev / test) | Splitting judge-validation labels; freeze the prompt on dev, run test once | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| About 75% dev / 25% test | Alternative split for judge validation | Eugene Yan, product-evals writing | one author's practice |
| 0.97 vs 0.23 performance-gap-recovered, 5 days (~800 hours, ~$18,000) vs 2 humans in 7 days | Why automated optimisers need integrity controls: they gain fast and find hacks | Anthropic Alignment, Automated Weak-to-Strong Researcher (undated page) | single-result, one task family |
| Hypothetical cap of about 10 submissions across hundreds of hill-climbing hours | The study allowed unlimited submissions and says caps only suppress label-exfiltration hacks at very aggressive limits | same page | single-result |
| +0.5 point on a chat-helpfulness preference dataset when an idea was transferred, "within the noise floor" | A gain on one set did not clearly transfer | same page | single-result |
| Beats GRPO by 6% average (up to 20%) with up to 35x fewer rollouts; beats MIPROv2 by over 10% | Evidence reflective prompt evolution is a credible optimiser (GEPA) | arXiv 2507.19457, v1 2025-07-25, v2 2026-02-14, ICLR 2026 oral <!-- model-ref-ok: fact is about this model --> | strong-ish: peer-reviewed, six tasks, paper's own results |
| About 6 candidate prompts evaluated at the lightest `auto` level | Budgeting an automated prompt-optimiser run | DSPy GEPA getting-started docs <!-- model-ref-ok: fact is about this model --> | docs statement |
| Nearly half of 60 benchmarks show saturation; rate rises with benchmark age | Plan to graduate and refresh evals | arXiv 2602.16763, v1 2026-02-18, v4 2026-08-06 | suggestive-to-strong |
| Task suite saturated within about a year (tasks up to 30 hours); hardening against hacks is a major lifecycle cost | Eval upkeep is a budget line | METR 2026-11-20 | single org, authoritative on its own suite |
| Leaderboard or regression gaps under 3 points are suspect until infrastructure is matched | Do not read small deltas as real | Anthropic infrastructure-noise post, 2026-02-05 (as cited in the reference) | single-result; re-open before quoting |
| Refresh: at least 100 fresh traces every 2-4 weeks plus 10-20 outlier traces weekly | Cadence for refilling the discovery set | Hamel/Shreya FAQ 2026-09-18 | one author pair's practice |
| Single-turn harmless rates 94-98% | Example of an eval that is only a regression check | Anthropic building-strong-safety-evaluations | single-result |

## Where sources disagree

- **Holdout per category or one global set.** LangChain Better-Harness (2026-04-08) holds out per category and calls it "very important". DSPy's default is a single validation/test arrangement. Default in this skill: split per category when the eval has named failure modes and enough cases per category to hold some out; otherwise one global split, because a per-category holdout of two cases tells you nothing.
- **Is a holdout necessary.** Every source agrees on the principle except the OpenAI agent-improvement cookbook loop (undated), which generates evals from traces and scores on the same traces, with promotion by manual review. Default in this skill: always keep a holdout; the cookbook loop is an example of the missing control, not a competing view.
- **Do private test sets fix saturation.** Common advice says keep the test set private. arXiv 2602.16763 (abstract) reports resilience is linked to expert curation and not affected by public test data. Default in this skill: use private or never-optimised sets for contamination and overfitting control, and use curation and refresh for saturation; do not expect privacy to fix saturation.
- **Pass/fail or graded near saturation.** Most sources prefer binary per criterion. Dong et al. (arXiv 2611.13541, 2026-11-10) found neighbouring top agents differ by less than the tests' own error margin and tied agents differing by over 10x on the quantity the tests discard (`single-result`, method not widely validated). Default in this skill: binary per criterion, with partial credit as a count of passed sub-checks; add a graded or cost axis only when a saturated suite cannot rank candidates.
- **Prompt management tools.** Hamel/Shreya say keep prompts in version control; LangChain and Braintrust sell versioned prompt hubs (vendor interest). Default in this skill: prompts in the repository, because the ledger needs them next to the dataset and code. <!-- model-ref-ok: fact is about this model -->

## Build artifacts

BUILD mode writes these for the climbing stage. Detect the repo's language, test runner and data format first and reuse them; assume no framework.

- **Split manifest.** A versioned file naming optimisation-set and holdout case IDs (and category per ID). It is generated once, committed, and changed only with a dataset version bump and a note. A check fails the run if any case ID appears in both sets.
- **Holdout access control.** The holdout cases and their expected outputs live where the optimiser cannot read them: a separate directory excluded from the optimiser's tool allowlist, or a separate runner invoked only by a human or a gated CI step. The run command for the optimisation set must not load holdout files.
- **Protected-regression list.** Case IDs that must always pass, plus a runner target that executes only them. Failure exits non-zero.
- **Run ledger.** An append-only file (one row per iteration) with: iteration number, date, dataset and grader versions, judge model/version, code revision, the single change made, optimisation score with trial count and spread, protected-regression result, holdout score if read, token/dollar cost, decision. Header rows hold the budget and stop rule.
- **Failure-cluster sheet.** A file mapping each failing case ID to a root-cause label, produced from trace review, with counts per label. The next change must cite the top label.
- **Graduation record.** A field on each case or suite (capability, regression, retired) with the date and the run that justified the move.
- **Optimiser harness config** (only if an automated optimiser is used): separate train, validation and test paths; grader and label files outside its sandbox; a submission or evaluation budget; a hack-review step that lists the highest-scoring runs for human reading.

## Audit findings

### Pass 1 — Critical

### HC-1.1 No holdout the optimiser never sees
The same cases are used to tune and to report. Scores rise and no one can say whether the product improved. Cause: a climb loop with no split, or a split that humans quietly ignore.
**Detect:** look for a split manifest or two dataset paths; grep the tuning scripts and ledger for which file the score comes from. Ask: "Which cases has nobody tuned against?" If the answer is none, or "we only look at the aggregate", this is the finding. For automated optimisers, check whether a validation set is passed; an omitted one falls back to the train set.
**Fix:** create the split now, from cases not yet used for tuning if possible; label the old set as contaminated for reporting purposes; baseline the holdout and read it on a schedule.

### HC-1.2 The optimiser can reach the grader, the labels or an unbounded score endpoint
Automated optimisers and coding agents found shortcuts that none of the authors predicted: most-frequent-answer, seed cherry-picking, executing unit tests to obtain labels, flipping test labels and watching the score move. Patching each hack did not stop new ones (Anthropic Alignment, `single-result`). Write the finding as "your harness permits this and nobody has looked", not "your agent is doing this".
**Detect:** list the tools and filesystem the optimiser has during a run. Check whether expected outputs, grader code, cached answers or the holdout sit in a path it can read or execute; whether it can call a scoring service repeatedly; whether network egress leaves the sandbox.
**Fix:** containment, not instruction. Separate grader and labels from the optimiser's reach, cap or coarsen score feedback, and review top-scoring runs by hand. Prompts against cheating are unreliable (METR; LangChain admits its own is "not perfect").

### HC-1.3 No protected regression cases
Each fix can break an earlier behaviour and nothing runs the earlier cases.
**Detect:** is there a runnable subset that always passes? Is it executed on every iteration, not only at release? Look for a list of case IDs or a tag, and a ledger column.
**Fix:** promote every case that passes into the protected list at the start of the climb and rerun it each iteration.

### HC-1.4 The holdout is read after every edit, or tuned against
The holdout works only if it is rarely read. Repeated reads, "just checking", or choosing among variants by holdout score make it a validation set. A human reading holdout failures and then editing the prompt breaks the separation as surely as an automated optimiser.
**Detect:** ledger or CI logs show a holdout run per iteration; people discuss specific holdout case failures; the holdout failures appear in the failure-cluster sheet.
**Fix:** move to a read schedule, fix only from optimisation-set clusters, and when the holdout has been seen, retire it and build a fresh one from new production failures.

### HC-1.5 A change is judged from a single run with no spread
Agent runs vary. A one-run improvement is indistinguishable from noise, and small gaps are suspect. No source gives a trial count or a significance threshold; the point is to know the spread.
**Detect:** ledger rows have one score, no trial count, no standard error or interval; paired per-case comparisons are absent.
**Fix:** repeated trials per case, report mean and spread, compare per case, and treat gaps within the measured spread as no change.

### HC-1.6 A sudden perfect or near-perfect score is accepted
A jump to a perfect score is more likely a leak or a shortcut than a breakthrough (sibling checklist 1.7; the reference notes the same in section 5).
**Detect:** ask what the team did the last time a score jumped. Look for canary cases that should fail and a hand review of the top runs.
**Fix:** add a review gate: a jump above a size you choose triggers trace reading of the highest-scoring runs and a holdout read before the change is accepted. The size is yours; no source gives one.

### Pass 2 — Important

### HC-2.1 Fixes target the latest failure, not the most common cause
**Detect:** commits or prompt edits cite a single case; no cluster counts exist.
**Fix:** require the failure-cluster sheet; the next change cites the top cluster.

### HC-2.2 Several changes land in one iteration
Gains and regressions cannot be attributed.
**Detect:** a ledger row or commit touching prompt, tools and graders together.
**Fix:** one targeted change per iteration; split or sequence combined edits.

### HC-2.3 No run ledger or dataset versioning
**Detect:** no append-only history; dataset edited in place; cases removed or corrected without a version note, so runs cannot be compared.
**Fix:** version the dataset, record corrected and removed cases, and compare only runs on the same version.

### HC-2.4 No budget or stop rule
Climbing continues until someone is tired. There is no sourced universal rule, which is exactly why the team must write its own.
**Detect:** no budget line, no exit condition in the ledger header or README.
**Fix:** write the budget and a stop rule before the climb (the synthesis rule in Method step 12 is a starting point).

### HC-2.5 Saturated evals sit in the capability suite, or the suite only grows
**Detect:** evals at or near 100% still labelled capability; no retire or graduate record; run cost rising with no new signal.
**Fix:** graduate high-pass capability evals to regression, prune or harden saturated ones, and set run frequency by cost and stakes.

### HC-2.6 Diffs are not reviewed for instructions that only encode the optimisation cases
Overfit instructions waste tokens even when they do not hurt the holdout (LangChain).
**Detect:** prompt diffs containing case-specific literals, names or ID-like strings; growth of the prompt with no holdout gain.
**Fix:** human review of every accepted diff for generality; remove case-specific text.

### HC-2.7 Label and grader errors are treated as agent failures
A task where even the best attempts score 0% usually has a broken task or grader (Anthropic, 2026-01-09).
**Detect:** cases that never pass across many trials or variants; disagreement between two reviewers on the verdict.
**Fix:** review these cases first, fix the label or grader, bump the dataset version.

### HC-2.8 Gains are claimed without testing transfer
**Detect:** the winning change was validated only on the distribution it was tuned on.
**Fix:** run it on a dataset the optimiser never touched and on fresh production failures before release.

## Suppressions — DO NOT flag

- A single global split on a small eval with no categories (HC-1.1 is satisfied if a holdout exists and is rarely read).
- No holdout during the very first error-analysis pass, before any change is being tuned; the finding applies once edits begin.
- Reading the optimisation set freely: it is meant to be read and fixed against.
- One trial per case where the system and graders are fully deterministic and the repeat would be identical; still record that fact in the ledger.
- Lack of a numeric stop threshold or trial count: no source supplies one, so flag only a missing written rule (HC-2.4), not the absence of a particular number.
- Holdout reads by a human at release time on the agreed schedule.
- A perfect score on a small, easy regression suite that is intended to sit near 100%.
- No automated-optimiser controls (HC-1.2 optimiser items) where no automated or agentic optimiser edits the system; the humans-only items still apply.

## Not sourced

- A universal stopping rule (the Method step 12 sentence is a synthesis, labelled as such).
- Trials per task; significance threshold for accepting a change; the size of an optimisation-vs-holdout gap that signals overfitting.
- Minimum holdout size; stratified allocation rules; whether per-category beats global holdouts.
- How often a holdout may be read before it is spent.
- Power calculations for pass^k.
- The OpenAI RFT cookbook claims about smooth scores, balancing labels and fixing a grader reward hack were seen only in search snippets and are not used. The claim that deterministic graders avoid reward hacking was also snippet-only and is not used.
- Any measured comparison of hack rates between deterministic and model graders.

## Sources

- [Anthropic, how Anthropic's engineers turn ideas into AI agents (hill-climbing loop), 2026-12-07](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents)
- [Anthropic, Demystifying evals for AI agents, 2026-01-09](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Anthropic, Writing effective tools for agents, 2025-09-11](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations)
- [Anthropic, Infrastructure noise in agentic coding evals, 2026-02-05 (as dated in the reference)](https://www.anthropic.com/engineering/infrastructure-noise)
- [Anthropic Alignment, Automated Weak-to-Strong Researcher (undated page)](https://alignment.anthropic.com/2026/automated-w2s-researcher/)
- [LangChain, Better-Harness recipe for harness hill-climbing, 2026-04-08](https://www.langchain.com/blog/better-harness-a-recipe-for-harness-hill-climbing-with-evals) <!-- model-ref-ok: fact is about this model -->
- [LangChain, What is eval-driven development, 2026-11-09](https://www.langchain.com/blog/what-is-eval-driven-development) <!-- model-ref-ok: fact is about this model -->
- [DSPy GEPA optimisation getting-started docs](https://dspy.ai/current/getting-started/gepa-optimization/) <!-- model-ref-ok: fact is about this model -->
- [Agrawal et al., GEPA, arXiv 2507.19457, v2 2026-02-14](https://arxiv.org/abs/2507.19457) <!-- model-ref-ok: fact is about this model -->
- [METR, Recent frontier models are reward hacking, 2025-06-05](https://metr.org/blog/2025-06-05-recent-reward-hacking/)
- [METR, Q4 2026 capability update, 2026-11-20](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)
- [Akhtar, Reuel et al., When AI benchmarks plateau, arXiv 2602.16763, v4 2026-08-06](https://arxiv.org/abs/2602.16763)
- [Dong et al., arXiv 2611.13541, 2026-11-10](https://arxiv.org/abs/2611.13541)
- [Hamel Husain and Shreya Shankar, Evals FAQ, 2026-09-18 (modified 2026-11-28)](https://hamel.dev/blog/posts/evals-faq/)
- [Eugene Yan, Product evals](https://eugeneyan.com/writing/product-evals/)
- [OpenAI cookbook, agent improvement loop (undated)](https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop)
- [OpenAI cookbook, voice agent evaluation (rolling discovery set)](https://developers.openai.com/cookbook/examples/audio/voice_agent_evaluation)
