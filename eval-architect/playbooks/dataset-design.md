# Dataset Design Playbook

> Facts in this playbook come from `references/eval-methodology-2026-12.md` (researched 2026-12-18), section 2 (eval data design), with two cross-references to section 4 for interval arithmetic. Strength labels follow that file: `practitioner consensus`, `one author's practice`, `suggestive`, `single-result`, `vendor-claim`. A one-author number is a default or a question to ask, not an established threshold.

## When to load

Load in DESIGN when choosing where eval cases come from and how many are needed; in BUILD when writing the dataset file, splits and labelling guide; in AUDIT when scoring dataset quality; in CLIMB before splitting data into optimisation and holdout sets.

## Method

1. **Name the decision the dataset serves.** Release gate, regression guard, hill-climb signal, or judge validation. Each needs a different size and split. If one dataset must serve several, separate the splits (step 7).
2. **Choose the source.** If the system has production traffic or historical cases, build from them: freeze inputs exactly as the agent sees them, match production proportions, keep the rationale and not only the label (Anthropic, 2026-12-07; one org's practice in regulated enterprise workflows). If there is no traffic, bootstrap with synthetic data (step 3) and mark every row `synthetic`. If you have both, tag each row with its source. Synthetic data cannot estimate production failure rates; never report a rate from a synthetic-only set.
3. **Generate synthetic data by dimensions, not free generation.** List the dimensions that change behaviour (for example dietary restriction, query complexity). Hand-write about 20 tuples. Then generate structured tuples first and convert each tuple to natural language in a separate prompt (Hamel and Shreya FAQ, one author pair). If most dimension combinations are valid, take the cross product and filter; if many are invalid, generate directly. Generate user inputs, not expected outputs, so you do not inherit the generator's bias (Hamel field guide). Verify that each generated case actually triggers its intended scenario.
4. **Get real failures into the set.** If a failure rate matters, the set needs enough failures, not just enough rows. Prefer organic failures; synthetic defects from a strong model tend to be exaggerated or too subtle, which is acceptable to bootstrap only (Eugene Yan, 2025-11-23). Use active learning once an evaluator is aligned: run it over unlabelled data and send likely failures to humans.
5. **Add negative and adversarial cases.** For every behaviour, include cases where it should and should not occur. Add: irrelevant or nonexistent input, over-long input, harmful input, ambiguous requests, multiple intents, typos, very short requests, conflicting instructions, and cases where humans disagree. A team whose offline set had many "must escalate" cases and almost no "do not escalate" cases scored 98% offline on escalation and then over-escalated in dogfooding (OpenAI Realtime Eval Guide, vendor anecdote).
6. **Label with a written guideline.** Make each criterion atomic and binary. Define edge cases explicitly. Have two experts label a sample blind and compute a chance-corrected statistic (Cohen's kappa). If grader-to-expert agreement does not approach expert-to-expert agreement, the grader is the problem; if experts disagree with each other, rethink the construct (Anthropic, 2026-11-13). Keep the label rationale with the row. There is no sourced kappa threshold to demand; set one from the cost of a wrong label.
7. **Split by purpose.** Judge validation: if you must pick a ratio, Hamel and Shreya use 10-20% train (few-shot), 40-45% dev, 40-45% test; Eugene Yan uses about 75% dev, 25% test. Freeze the prompt on dev, run test once, and investigate if test falls well below dev. Optimisation: split each behavioural category into an optimisation set and a holdout whose distribution matches the rest (LangChain, 2026-04-08), baseline both before any change, and check the holdout before each release. If the system is tuned against the set, a holdout nothing optimises against is required (Anthropic, 2026-12-07).
8. **Size from the decision.** If the decision depends on a rate, compute the interval width you can tolerate and the failures needed to get it (see `statistics.md`); do not size by row count. If the rows share a source (same document, repo, fixture), count clusters, not rows. If you only need to start, 20-50 real-failure tasks is the sourced start for agents, and 10-50 seed cases for critical voice flows.
9. **Stratify only with a stated reason.** If you allocate rows across strata, say why: proportional to production (the sourced guidance) or oversampled to get enough failures per stratum. No source gives allocation weights.
10. **Audit contamination across three channels.** Code each as open, partial, closed or unknown: training-time exposure, evaluation-time retrieval, and pipeline or scaffold leakage; treat unknown as open (fail-closed; Yang et al., 2026-10-05, single-result). Use data newer than the model's training cutoff or synthetic data, randomise irrelevant details such as answer order, and close shortcut paths to full credit. If the agent can search the web, filter by benchmark-identifying keywords; keyword filtering worked better than URL blocklists in one case (Anthropic, 2026-03-06).
11. **Build multi-turn sets deliberately.** Either simulate the user with a separate model driven by an expert-written scenario (goals, tactics, persona, situation, tone; fixed first turn; many runs with dimensions varied independently), or use N-1 testing: replay the first N-1 turns of a real conversation and score the last turn. The FAQ says N-1 often works better but is less flexible. Grade each transcript; one bad turn can fail the conversation.
12. **Tag every row.** Behavioural category, source (production, synthetic, external), difficulty or dimension values, modality or audio condition, expected tool call where relevant. Tags enable per-category holdouts, targeted runs and cost control; a small well-tagged set beats a large noisy one (LangChain, 2026-04-08).
13. **Version and lock.** Give the dataset a version. Record corrections and removed cases. Before comparing two runs, confirm they used the same version. Never edit rows in place.
14. **Watch saturation and refresh.** If an agent passes every solvable task, the set no longer gives a signal; move it into the regression suite and add harder capability cases while preserving the construct (Anthropic, 2026-01-09; 2026-11-13). Prune saturated or no-longer-useful evals; suites should not grow monotonically (LangChain). Feed fresh production failures into a rolling discovery set.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| 20-50 tasks | Start of an agent eval set | [Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09 | One org's guidance |
| 100-200 labelled per failure mode; 30-50 Pass and 30-50 Fail in dev and in test | Judge validation set | [Hamel and Shreya FAQ](https://hamel.dev/blog/posts/evals-faq/), 2026-09-18 | One author pair's practice |
| 10-20% / 40-45% / 40-45% train/dev/test; or about 75% / 25% dev/test | Judge-validation splits | Hamel FAQ; [Eugene Yan](https://eugeneyan.com/writing/product-evals/), 2025-11-23 | Two authors' practices; they differ |
| 100+ examples "in many cases" | CI set | Hamel FAQ | One author pair's practice |
| at least 50-100 fails within 200+ samples | Bounding a defect rate | Eugene Yan, 2025-11-23 | One author's practice |
| n=200 at 3% defect: about plus or minus 2.4% (upper about 5.4%); n=400: about plus or minus 1.7% (upper about 4.7%); halving the margin needs about 4x samples | Whether a set can prove a 5% bound | Eugene Yan, 2025-11-23 | Simple proportion interval; lower bound on needed n if rows are clustered |
| floors of 100 items (complex multi-turn) and 1,000 (simple single-turn); multi-turn CIs can exceed plus or minus 10 points | Statistical floors for safety evals | [Anthropic](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13 | One org's guidance |
| 10-50 seed cases | Critical voice flows | [OpenAI Realtime Eval Guide](https://developers.openai.com/cookbook/examples/realtime_eval_guide), undated | Vendor guidance |
| kappa can be as low as 0.2-0.3 between human raters; humans can miss up to 50% of defects | Why a grader can beat a human labeller | Eugene Yan, 2025-11-23 | One author's survey; his kappa bands (0.4-0.6 substantial, above 0.7 excellent) are his gloss, not a standard |
| 11 of 1,266 problems had benchmark-sourced answers; unintended-solution rate 0.24% single-agent vs 0.87% multi-agent | Scale of web contamination in one run | [Anthropic](https://www.anthropic.com/engineering/eval-awareness-browsecomp), 2026-03-06 | Single-result, one benchmark |
| nearly half of 60 benchmarks show saturation; rate rises with age | Plan for refresh | [Akhtar, Reuel et al.](https://arxiv.org/abs/2602.16763), v1 2026-02-18, v4 2026-08-06 | Suggestive to strong |

## Where sources disagree

- **Synthetic data.** Hamel and Shreya treat dimension-based synthetic data as the way to bootstrap and widen coverage, with listed limits (not for production rates, specialised domains, low-resource languages, high-stakes settings, underrepresented groups). Anthropic (2026-12-07) advises against relying on synthetic data beyond first prototypes in regulated workflows. Eugene Yan says synthetic defects from strong models are unrealistic. Default in this skill: synthetic to bootstrap and for coverage, labelled as such, never as the source of a rate, because all three sources accept that much.
- **Private test sets versus saturation.** Common advice is to keep test sets private. The saturation study's abstract says resilience is linked to expert curation and not affected by public test data, so privacy alone does not prevent saturation. Yang et al. still give contamination channels that privacy partly closes. Default in this skill: keep a private holdout for contamination and optimisation reasons, and plan refresh for saturation separately, because they are different problems.
- **Fail-count targets and split ratios.** Eugene Yan's 50-100 fails in 200+ answers "can I bound a defect rate"; Hamel and Shreya's 30-50 Pass and 30-50 Fail per split answers "is the judge valid". The split ratios also differ. Default in this skill: use the decision to choose (step 8); use Hamel's ratios for judge validation when the dataset is large enough to hold them, and Eugene's when it is not, because neither source tests the other's choice.
- **Per-category versus global holdout.** LangChain holds out per category; the DSPy GEPA documentation defaults to one validation set (and notes that omitting it reuses the train set). Default in this skill: per category when categories are tagged and each has enough rows to split, otherwise global, because the sources do not resolve it.

## Build artifacts

BUILD mode writes, using the repo's existing data format (detect jsonl, csv, parquet, yaml or a database table already in use, and the existing test-data directory):

- **Versioned dataset file(s).** One row per case with: stable ID, input exactly as the system receives it (including any fixture or environment reference), expected outcome or reference solution location, label and rationale, tags (category, source, dimension values, modality), split (`dev`, `test`, `holdout`, `optimise`), dataset version added, and status (active, retired, corrected with pointer to the replacement).
- **Dataset manifest.** Version, date, row counts per split and per tag, source breakdown, known limitations (for example synthetic share), and what changed since the last version.
- **Labelling guide.** Criteria in atomic binary form, edge-case definitions, worked examples of each verdict, the named owner, and the agreement result (statistic, sample size, date).
- **Synthetic generation spec, if used.** Dimensions, the hand-written seed tuples, the generation prompts and the verification step. Generated rows reference the spec version.
- **Contamination note.** The three channels and each channel's status, with date.
- **Split script.** Deterministic (seeded or hash-based on ID) so splits do not drift between runs; it must refuse to move a row between splits once frozen.
- **Fixture store for agent tasks.** A snapshot or mock of the systems the agent reads, matched to production proportions.

## Audit findings

### Pass 1 — Critical

### DS-1.1 No holdout the optimiser never sees
The same rows are used to tune prompts, tools or skills and to report results. Detect: read the dataset loader and the tuning loop; look for a split field or separate files; ask whether any set is excluded from every tuning run; check whether the headline score comes from the tuned-on rows. Fix: steps 7 and 13; create a holdout, baseline it, and report it separately before release.

### DS-1.2 Rates reported from a synthetic-only set
A pass rate or defect rate is quoted for production behaviour but every row is generated. Detect: source tag or generation scripts; whether any row traces to a real input. Fix: label the number as synthetic coverage, or source real cases (step 2).

### DS-1.3 Expected outputs generated by the system under test or by the dataset generator
Labels come from the same model that produced the inputs or the answers. Detect: read the generation scripts for output fields filled by a model; check that the labelling step involved a domain expert. Fix: generate inputs only; have an expert write or verify labels (steps 3 and 6).

### DS-1.4 No labelling guideline and no agreement measurement
Detect: look for a guideline document, a second labeller on any sample, a kappa or agreement figure. Fix: step 6.

### DS-1.5 Contamination channels never audited
Detect: ask whether the dataset postdates the model's training cutoff or is synthetic; whether the agent has web search or filesystem access to the data; whether grader or answer files sit inside the agent's environment; whether anyone coded the three channels. Fix: step 10. Write the finding as "your set permits this and nobody has checked," not as an observed leak.

### Pass 2 — Important

### DS-2.1 Sized by row count, not by decision or failure count
Detect: ask what interval width the decision needs; count failing rows in the set. Fix: step 8; see `statistics.md`.

### DS-2.2 Rows are not tagged
Detect: schema for category, source and dimension fields. Fix: step 12.

### DS-2.3 Dataset unversioned or edited in place
Detect: git history showing rows edited without a version; result files with no dataset version. Fix: step 13; store the version beside every result.

### DS-2.4 Positives without paired negatives
Detect: for each behaviour tested, find cases where it must not occur. Fix: step 5; measure both rates.

### DS-2.5 Saturated cases never graduate or retire
Detect: per-case pass history; cases at 100% for many runs still counted in the headline capability score. Fix: step 14.

### DS-2.6 Multi-turn cases are scripted single paths
Detect: look for a scenario spec, a user simulator or N-1 replay; fixed assistant turns inside the dataset. Fix: step 11.

### DS-2.7 Production sample is not representative
All rows hand-picked or from one customer; no random component; proportions differ from traffic. Detect: compare tag proportions with production logs. Fix: steps 2 and 9.

### DS-2.8 Rows from one source treated as independent
Detect: shared repo, document or fixture across many rows. Fix: record a cluster ID per row and use it in `statistics.md` step 2.

## Suppressions — DO NOT flag

- A first set of 20-50 tasks is the sourced starting size.
- A synthetic-only set is acceptable for a prototype with no traffic if it is labelled synthetic and no production rate is quoted from it.
- No holdout is needed when nothing tunes against the set (a pure measurement of a frozen system); flag only if tuning begins.
- A public benchmark used only for rough orientation, with a private task set making the decision, is not a finding.
- Hand-picked rows are fine for a regression suite of known past bugs; DS-2.7 applies to sets used to estimate rates.
- Deterministic systems with no LLM in the critical path need ordinary unit tests, not this playbook.

## Not sourced

- No primary source gives rules for stratification weights (proportional versus oversampled). Closest: "match production proportions" (Anthropic) and "stratified sampling" for review (Hamel).
- No source gives a required kappa value or a number of dual-labelled rows.
- No source gives a rule for how often a set must be refreshed beyond Hamel's trace-review cadence; the saturation study shows saturation rises with age, not a refresh interval.
- No source gives a published standard for verifying that a sandbox or fixture reset is clean.

## Sources

- [Anthropic, How Anthropic's engineers turn ideas into AI agents](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents), 2026-12-07
- [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13
- [Anthropic, Eval awareness in BrowseComp performance](https://www.anthropic.com/engineering/eval-awareness-browsecomp), 2026-03-06
- [Hamel Husain and Shreya Shankar, Evals FAQ](https://hamel.dev/blog/posts/evals-faq/), 2026-09-18 (modified 2026-11-28)
- [Hamel Husain, Field guide](https://hamel.dev/blog/posts/field-guide/), 2025-03-24
- [Eugene Yan, Product evals in three simple steps](https://eugeneyan.com/writing/product-evals/), 2025-11-23
- [LangChain, Better Harness](https://www.langchain.com/blog/better-harness-a-recipe-for-harness-hill-climbing-with-evals), 2026-04-08
- [OpenAI, Realtime Eval Guide](https://developers.openai.com/cookbook/examples/realtime_eval_guide), undated
- [Yang et al., contamination audit framework (arXiv 2610.05830)](https://arxiv.org/abs/2610.05830), 2026-10-05
- [Akhtar, Reuel et al., When AI Benchmarks Plateau (arXiv 2602.16763)](https://arxiv.org/abs/2602.16763), v1 2026-02-18, v4 2026-08-06
- [DSPy, GEPA optimization](https://dspy.ai/current/getting-started/gepa-optimization/), undated
