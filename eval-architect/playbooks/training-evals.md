# Training Evals Playbook

> Provenance: facts come from `references/eval-methodology-2026-12.md` (researched 2026-12-18), section 8 (evals for training: fine-tuning and RL), plus its sections 3, 5 and 9 where noted, and from the training sweep (researched 2026-12-18) summarised in the Method and tables here. Training-surface facts (which provider offers or has closed which tuning product, shutdown dates, base-model retirement dates) are dated 2026-12-18 and must be re-verified on the provider's own pages before acting. Strength labels follow the reference: `strong`, `suggestive`, `single-result` for empirical claims; `practitioner consensus` or `one author's practice` for method claims; `vendor-claim` where a provider describes its own product; `synthesis` where a report says the sentence is its own. A `single-result` or `one author's practice` item is a default or a question to ask, never an established fact.

## When to load

Load when someone proposes fine-tuning, preference tuning, reinforcement-based tuning with a grader, or distillation; when a team wants to mine production traces for training data; when an existing tuned model must be audited; or when an eval's score will be used as a reward. Load before BUILD writes any training data pipeline.

## Method

1. **Gate: eval set and prompt baseline first.** All provider guides put an eval set and a prompt baseline before any training (OpenAI, Anthropic, Google, Microsoft, AWS; guidance, not measurement). If no eval set exists, build one before anything else. If no prompt or few-shot baseline exists, run it. Train only on a measured, repeated failure that prompting and context changes did not fix. If the baseline already meets the success criteria, do not train. Not every failing eval is best solved by prompts or tuning: a different model can fix latency or cost more easily (Anthropic prompt-engineering overview).
2. **Name the gap and pick the remedy.** (AWS customisation best practices, guidance not measurement; Google tuning overview.)
   - Knowledge gap, or content that changes often: use retrieval, tools or context, not weights. Research agrees at the scales tested (Ovadia et al. 2023; Gekhman et al. 2024: new-fact examples are learned slowly and then raise hallucination).
   - Behaviour, format, style, schema, tool selection or argument accuracy where a right answer exists: supervised tuning on examples.
   - Verifiable tasks with several valid solutions (code, SQL, multi-step reasoning) and a robust, fast, hard-to-exploit grader: reward-based tuning, after a solid baseline.
   - Cost, latency or a smaller model for a narrow task already solved by a larger one: distillation, after the terms check in step 9.
   Record the chosen remedy and the evidence in the plan. If the gap is unmeasured, go back to step 1.
3. **Partition before mining.** Create three sets before any production-trace mining: training, validation (checkpoint selection) and a final test that is never touched (Microsoft reward-tuning how-to, updated 2026-10-29). The eval set itself and the final test must be excluded from every data pipeline. Assign cases by ID from a split manifest; add a check that fails the pipeline if an eval case ID appears in training data.
   - If traces share a cluster (same task, same document, same environment), keep each cluster on one side of the split (leak-cluster-guarded partition; Bansal et al., `single-result`).
4. **Build training data from evidence.** Reuse trace review to curate data (Husain 2024, `one author's practice`: most of the labour is assembling high-quality data). Prefer quality and deduplication over volume (Google, AWS). Filter trajectories structurally (keep ones where the model itself emitted the tool calls) and by step quality, not only by final outcome (Bansal; Ma et al.; both `single-result`, narrow benchmarks). If the data is synthetic, say so in the manifest; there is no sourced guidance on synthetic-data failure modes.
5. **Test the grader adversarially before the first reward-based run.** The grader is the reward. Score correct, incorrect and malformed responses; try superficial responses that should earn nothing; run each sub-grader and read per-criterion rewards, because a high total can hide a poor criterion (Microsoft). If the grader is a model, expect nondeterminism; if it is code, run it without network or secrets.
   - If a superficial response scores high, fix the grader first; do not start the run.
   - If the grader returns a number per submission to the policy under training, that number can leak labels (documented in the Anthropic Alignment weak-to-strong study, `single-result`); keep grader source and fixtures unreachable and cap or noise the score.
   - Prefer deterministic graders where a rule exists, and inspect high-reward trajectories by hand. These last rules are the reference's synthesis, not a source claim.
6. **Check whether reward-based tuning is worth starting.** Use the baseline reward on a small sample (Bedrock RFT guidance: begin with 100-200 examples and validate reward correctness).
   - If baseline reward is consistently near zero, tune with supervised examples first to bootstrap.
   - If it is already above about 95%, reward-based tuning may be unnecessary.
   - If reliable labels are cheap, if the gap is knowledge, if the reward is noisy, sparse, easy to game or expensive, if the task has one correct answer or a strict schema, or if safety constraints are not crisp enough to encode in the reward, use supervised tuning or retrieval instead (AWS; vendor guidance).
7. **Monitor the run against held-out tasks.** Compare checkpoints on held-out tasks, not training loss (Microsoft). Reward rising while validation reward falls or stays flat means exploitation or overfitting. Other flags in vendor guidance: reward plateaus below 0.15, rising variance. If the signal appears, stop, inspect trajectories, patch the grader, restart; do not just punish the behaviour (METR 2025-06-05: pressure on detected hacks may push toward subtler ones; patch the scoring function).
8. **Run the full eval set, plus regression evals, after tuning.** Include the baseline's passing cases, general behaviour (instruction following), and safety and policy behaviour. Benign tuning can erode them (Qi et al. 2023, `strong` for attack, `suggestive` for benign; narrow-data effects in Betley et al. 2025; both on older models), and automated safety judges can be unreliable on incoherent post-tuning outputs (Vishnubhotla et al. 2026, `suggestive`). If general-behaviour evals regress, mix general data into training or reduce the dose (Thinking Machines, `suggestive`, one lab: a domain-only mix dropped an instruction-following score sharply and a mix recovered most of it). Evaluate the final serving runtime, not only an in-session sample (Microsoft).
9. **Check terms before distilling or training on outputs.** Read the specific text, every time (not legal advice; a legal review item). If a provider's output is the teacher, confirm the resulting model is allowed under that provider's terms (Anthropic Help Center 2026-03-16 and Commercial Terms D.4; OpenAI Services Agreement 3.3(e) effective 2026-01-01). For open-weight teachers read the licence version actually used; some licences require naming or attribution of derived models, set user-count thresholds, or define distillation as a derivative (see Numbers). If the use may be "competing", stop and escalate to the user's counsel.
10. **Plan the end of life before the first run.** A tuned model retires with its base. Providers sunset managed tuning surfaces and base models faster than a tuned artefact's useful life (see Numbers). Keep training data, split manifest, grader code and eval set as portable files you own; budget a re-tune and a re-eval when the base changes; prefer a base you can host if lock-in matters. Re-verify the provider's current offering on its own pages before committing.
11. **Weigh the evidence against training.** Prompting with strategies beat specialist tuned models in one medical benchmark study (Nori et al. 2023; strong for that scope only). RAG beat unsupervised tuning for knowledge. OpenAI closed self-serve tuning and its guide now documents prompting and few-shot only; no reason is stated and none should be inferred. No source measures a newer base overtaking an old tune. State both sides to the user and let the eval decide.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| Begin with 100-200 examples and validate reward correctness | Starting size and check for reward-based tuning | AWS Bedrock reinforcement fine-tuning page (undated) <!-- model-ref-ok: fact is about this model --> | vendor guidance |
| Baseline reward consistently 0%: do supervised first; above 95%: reward tuning may be unnecessary | When reward-based tuning is not worth starting | same page <!-- model-ref-ok: fact is about this model --> | vendor guidance |
| Training reward up while validation down; plateau below 0.15; rising variance | Run-health flags | same page <!-- model-ref-ok: fact is about this model --> | vendor guidance |
| Supervised: hundreds to thousands of examples (about 100+ a reasonable start); preference: hundreds to thousands of pairs; reward-based: dozens to a few hundred prompts | Data volume by technique | Google Vertex tuning overview (undated) <!-- model-ref-ok: fact is about this model --> | provider guidance |
| "As few as a few hundred examples" for supervised | Lower bound for behaviour tuning | AWS Nova best practices (undated) <!-- model-ref-ok: fact is about this model --> | vendor guidance |
| Up to 66% average improvement over base models | Marketing figure; do not plan on it | AWS Bedrock RFT page <!-- model-ref-ok: fact is about this model --> | vendor-claim; no scope stated |
| OpenAI self-serve fine-tuning shut down 2026-12-15 (notice 2026-05-07); fine-tuned models serve until their base shuts down | Hosted tuning surface closed | OpenAI deprecations page, fetched 2026-12-18 <!-- model-ref-ok: fact is about this model --> | provider page; governs over the forum post |
| Forum post (2026-05-08) quoting an email: training through 2027-01-06 | Conflicts with the date above | OpenAI Developer Community, secondhand <!-- model-ref-ok: fact is about this model --> | secondhand; not used for decisions |
| OpenAI Evals API, datasets, prompt optimiser and eval graders shut down 2026-11-30 | The eval-side services used by tuning flows also closed | OpenAI deprecations page <!-- model-ref-ok: fact is about this model --> | provider page |
| Fireworks docs: "Managed SFT and DPO no longer accept new jobs" (undated warning; trained models stay deployable). The 2026-08-31 Fireworks post describes Managed Training with SFT, RFT and DPO as available | Hosted tuning surface contracting beyond OpenAI | Fireworks docs and blog <!-- model-ref-ok: fact is about this model --> | provider page |
| No tunable model in the Gemini API or AI Studio since May 2025; tuning is supported on Google's Gemini Enterprise Agent Platform (the page does not name Vertex) | Where tuning lives | Google AI Studio tuning page <!-- model-ref-ok: fact is about this model --> | provider page |
| Only fine-tunable Anthropic entry on Bedrock listed Claude 3 Haiku; its EOL 2026-09-10 in main regions; distillation not available for Anthropic models, no confirmed timeline | Base retirement removes the only tunable option | AWS Bedrock supported-models, lifecycle and distillation pages <!-- model-ref-ok: fact is about this model --> | provider pages; "not offered" by Anthropic is inferred, not stated |
| After a base is Legacy: no new tuning jobs, no new Provisioned Throughput; after EOL requests fail; access may lapse after 15 days of inactivity | Cost of owning a tuned model | AWS Bedrock lifecycle pages | provider pages |
| 10 adversarial examples, under $0.20, broke alignment on one model; benign tuning weakened safety less | Why safety evals follow tuning | Qi et al., arXiv 2310.03693, 2023-10-05 <!-- model-ref-ok: fact is about this model --> | strong for attack; suggestive for benign; older model |
| Instruction-following score 85% to 45% after domain-only training; 79% with 30% chat mix; 83% with on-policy distillation from the prior model | Forgetting and the mix fix | Thinking Machines on-policy distillation post, 2025-10-27 (June 2026 update) <!-- model-ref-ok: fact is about this model --> | suggestive; one lab, one 8B model |
| Student agreement with teacher labels 0.913; teacher self-agreement on rerun 72.7% | Agreement is not correctness; teacher noise | Wang, arXiv 2610.14576, 2026-10-10 | single-result; workshop paper |
| Open-weight licence clauses: Llama 4 licence (effective 2025-04-05) requires "Llama" at the start of the name of a model trained on its outputs and a licence above 700M monthly users; DeepSeek-V3 model licence (v1.0, 2023-10-23) counts distillation and synthetic training data as derivatives | Why the teacher's licence must be read per version | Licence files in each model's repository (not re-verified) <!-- model-ref-ok: fact is about this model --> | provider text; version-specific; later releases not checked |
| 27% error-rate reduction on MedQA by prompting without domain tuning | Evidence a prompt can beat tuned specialists | Nori et al., arXiv 2311.16452, 2023-11-28 <!-- model-ref-ok: fact is about this model --> | strong for that scope; 2023 models |
| Synthetic-only baseline 43.6% vs trace-based 42.7%, "within noise" | Synthetic data can equal trace data on one benchmark | Bansal et al., arXiv 2606.10064, 2026-06-08 | single-result |

## Where sources disagree

- **When to tune at all.** Providers' own guides say prompt first and tune only for a measured gap. Vendors report customer wins from tuning on narrow tasks (for example a legal-task all-pass rate and latency gains in Fireworks' 2026-08-31 post; vendor-claim, flat-cost claim unverified). Medprompt-style results show prompting beating tuned specialists in one domain. Default in this skill: tune only when the eval shows a gap prompting and retrieval cannot close, and require the tuned model to beat the best prompt baseline on a held-out set, because vendor wins are single-result and unreplicated. <!-- model-ref-ok: fact is about this model -->
- **LoRA capacity.** Schulman/Thinking Machines (2025-09-29): LoRA matches full fine-tuning on small-to-medium sets and in reinforcement learning when applied to all layers. Biderman et al. (arXiv 2405.09673, 2024-05-15): about 100K pairs and 20B continued-pretraining tokens in code and math, LoRA substantially underperforms full tuning but forgets less. Default in this skill: assume adapters suffice for behaviour shaping and reward-based tuning and not for large knowledge-absorbing runs, because the papers differ in scale, domain and rank, and test on your own eval. <!-- model-ref-ok: fact is about this model -->
- **When OpenAI tuning ends.** OpenAI's deprecations page says 2026-12-15; a secondhand forum post says training through 2027-01-06. Default in this skill: the provider's page governs, and any plan checks the live page before acting, because the forum post is a quote of an email. <!-- model-ref-ok: fact is about this model -->
- **Deterministic or model graders as rewards.** No opened source compares hack rates. Default in this skill: deterministic where a rule exists and a model grader only with per-criterion inspection, because the sourced failure modes (judge bias exploited by the policy, Wang et al., arXiv 2606.04923, 2026-06-03) apply to model graders and the comparison is unsourced.
- **Output-training terms.** Anthropic's Help Center (2026-03-16) allows training non-competing models and, per the fetched digest, lists some prohibited uses; the Commercial Terms D.4 bar building competing products or services including training competing models. The two texts do not read identically. Default in this skill: treat as a legal review item and quote the actual clause in the plan, because the line is the vendor's. <!-- model-ref-ok: fact is about this model -->

## Build artifacts

BUILD mode writes these for the training stage. Detect the repo's language, data format and pipeline tools first and reuse them; assume no framework and no particular provider.

- **Readiness record.** A short file stating the eval set version, the prompt and few-shot baseline score on it, the measured gap, the chosen remedy (retrieval, supervised, reward-based, distillation) and the reason the alternatives were rejected.
- **Split manifest for training.** Case or trace IDs assigned to training, validation and final test, with cluster keys where traces share a unit, plus the eval-set IDs marked as excluded. A check script fails if any excluded or final-test ID appears in a training file, and runs in CI.
- **Training data builder.** A script that reads traces, applies the filters (structural, step quality, dedup), writes data files in the provider's required format, and writes a provenance file per record: source trace ID, filter results, whether synthetic, teacher identity if distilled.
- **Grader module with adversarial tests.** The grader as a function with tests for correct, incorrect, malformed and superficial responses; a per-criterion score output; a runtime that cannot read the grader source or fixtures from the policy side; a limit or noise on feedback to the policy.
- **Run ledger for training.** An appended row per run: base model identity, data version, hyperparameters, baseline and checkpoint scores on validation, final-test score read once, per-criterion rewards, cost, stop reason.
- **Post-tuning regression suite.** The full eval set, the baseline's previously passing cases, general-behaviour cases and safety/policy cases, runnable against any model endpoint with the judge pinned; results stored beside the baseline.
- **Terms check record.** A file naming each teacher or data source, the clause text and version consulted, the date, the reviewer, and the decision.
- **Lifecycle note.** The base model identity, the provider's stated retirement date if any, where data, grader and manifest are stored, and the re-tune and re-eval trigger.

## Audit findings

### Pass 1 — Critical

### TR-1.1 Training started with no eval set or no prompt baseline
There is nothing to show the tuned model is better than a prompt change that costs nothing.
**Detect:** no eval set and baseline score in the repo or the plan; training config exists before an eval file; ask "what did the best prompt score?"
**Fix:** build the eval set and baseline first (Method step 1); stop training work until then.

### TR-1.2 Eval or final-test cases are in the training data
Scores after tuning are inflated by leakage. Common route: mining production traces before partitioning.
**Detect:** diff case IDs and content between the eval set and training files; check whether the partition happened before mining; look for near-duplicates across clusters.
**Fix:** partition first, mark eval and final-test IDs excluded, add a CI leak check, and rebuild the eval set if it was contaminated.

### TR-1.3 The grader was not tested adversarially before reward-based tuning
Rising reward does not establish better task performance if the policy exploits the grader.
**Detect:** no tests for malformed or superficial responses; only a total reward is logged; held-out task quality is not tracked against reward.
**Fix:** adversarial grader tests, per-criterion logging, and a held-out comparison during the run (Method steps 5, 7).

### TR-1.4 The policy under training can reach the grader or labels
A scoring path that returns a number per submission leaks labels; graders and fixtures reachable from the rollout environment get exploited. The documented cases are optimiser and agent studies (`single-result`), so write the finding as "your harness permits this and nobody has looked".
**Detect:** is grader code or expected output in the rollout filesystem; does the policy see exact scores; is submission count capped?
**Fix:** containment; cap or noise feedback; patch exploits in the scoring function rather than punishing behaviour.

### TR-1.5 A knowledge gap is being sent to weights
Facts that change or must be current are being trained in.
**Detect:** training data is documents or Q&A of facts; the failures in the eval are missing or stale facts.
**Fix:** move to retrieval or tools; keep tuning for behaviour.

### TR-1.6 Distillation or output training with no terms check
Using a provider's outputs to train a model may breach terms.
**Detect:** training data produced by a hosted model; no terms record.
**Fix:** terms check record with the clause text; legal review before training; choose a licence-compatible teacher.

### TR-1.7 No post-tuning regression, safety or behaviour evals
Benign tuning can erode safety and instruction following.
**Detect:** only the target-task score is reported after tuning; no general or safety suite; no baseline comparison.
**Fix:** the regression suite in Build artifacts, run on the serving runtime; use a capability-grounded protocol if judges are unreliable on the outputs.

### Pass 2 — Important

### TR-2.1 Reward-based tuning started with a baseline near zero or near ceiling
**Detect:** baseline reward not measured, or at about 0% or above about 95%.
**Fix:** supervised bootstrap if near zero; skip reward-based tuning if near ceiling.

### TR-2.2 The final test set is used for checkpoint selection or hyperparameters
**Detect:** the ledger shows many final-test reads; validation set absent.
**Fix:** three sets; read the final test once.

### TR-2.3 Only a single aggregate reward is tracked
A high total can hide poor performance on one criterion.
**Detect:** logs without per-grader rewards.
**Fix:** log and review each criterion.

### TR-2.4 No lifecycle plan for base-model retirement
The tuned artefact dies with its base; data and graders live only on a vendor surface.
**Detect:** training data or graders not in the repo; no note of the base's retirement terms; provider page not re-checked.
**Fix:** lifecycle note and portable files; re-verify the provider's pages.

### TR-2.5 Volume over quality in the data
**Detect:** large scraped sets, no dedup, no expert review of a sample, no filter on step quality.
**Fix:** review a sample, dedup, filter, and prefer a smaller clean set.

### TR-2.6 Forgetting is not measured
**Detect:** no general-behaviour eval after tuning; domain-only data mix.
**Fix:** add general-behaviour cases; test a mixed dataset.

### TR-2.7 Teacher agreement is reported as correctness
In a distillation report, matching the teacher says nothing about whether the teacher was right.
**Detect:** the headline metric is agreement with teacher labels; no independent ground truth; no teacher self-agreement measurement.
**Fix:** score against independent labels; measure teacher self-agreement; examine disagreements blind.

### TR-2.8 Dependence on a hosted tuning or eval surface that has closed or may close
**Detect:** code calls a tuning or grader endpoint; no check of the provider's current deprecations page.
**Fix:** check the live page, plan a portable path, and note the date of verification.

## Suppressions — DO NOT flag

- Supervised tuning with no reward grader: TR-1.3 and TR-1.4 apply only to reward-based tuning.
- Few-shot or prompt-optimiser work with no weights changed; use the hill-climbing playbook, not this one.
- Absence of a retired provider surface: if the team chose retrieval or prompting after reading the closures, that is the intended outcome.
- A smaller training set than a vendor's quoted size, if validation shows the gap closed.
- Training on the team's own labelled data with no vendor outputs: TR-1.6 does not apply.
- Distillation from an open-weight teacher whose licence version was checked and recorded.
- A prompt baseline that already meets success criteria and no tuning planned: do not flag missing training artefacts.
- Safety suite absent for a purely internal classifier with no generative output, if the owner documents it.

## Not sourced

- Current Mistral fine-tuning offering (the docs page returned 404; only snippets exist; not asserted).
- Tinker pricing, full model list and deprecation page.
- Official Google statement on what happens to a tuned model when its base retires (only community reports, not used).
- OpenAI's reason for winding down fine-tuning and Evals; none is stated and none should be inferred.
- First-party guidance on distillation in 2026 beyond the AWS and Microsoft pages; synthetic-data failure-mode guidance; audio fine-tuning offerings.
- Qwen and DeepSeek licence terms for current model versions.
- A measured case of a newer base model beating an older tune.
- Fireworks managed reward-tuning pause (snippet only, not opened).
- Nova data-volume requirements for reward-based tuning and distillation.
- Any comparison of hack rates between deterministic and model graders; OpenAI's reward-hacking fix and smooth-score guidance (snippet only).
- Anthropic first-party statement of whether any current Claude model is fine-tunable ("not offered" is inferred).
- Several search-surfaced 2026 reward-hacking papers were not opened and are leads only.

## Sources

- [OpenAI deprecations page, fetched 2026-12-18](https://developers.openai.com/api/docs/deprecations) <!-- model-ref-ok: fact is about this model -->
- [OpenAI model optimization guide, fetched 2026-12-18](https://developers.openai.com/api/docs/guides/model-optimization) <!-- model-ref-ok: fact is about this model -->
- [OpenAI Developer Community, fine-tuning availability post, 2026-05-08 (secondhand)](https://community.openai.com/t/openai-s-self-serve-fine-tuning-availability/1380481) <!-- model-ref-ok: fact is about this model -->
- [OpenAI Services Agreement, effective 2026-01-01](https://openai.com/policies/services-agreement/) <!-- model-ref-ok: fact is about this model -->
- [Anthropic, prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Anthropic Help Center, using Outputs to train a model, 2026-03-16](https://support.claude.com/en/articles/12326764-can-i-use-my-outputs-to-train-an-ai-model)
- [Anthropic Commercial Terms, effective 2025-06-17](https://www.anthropic.com/legal/commercial-terms)
- [AWS Nova 2 best practices](https://docs.aws.amazon.com/nova/latest/nova2-userguide/nova-hp.html) <!-- model-ref-ok: fact is about this model -->
- [AWS Bedrock reinforcement fine-tuning](https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html) <!-- model-ref-ok: fact is about this model -->
- [AWS Bedrock supported custom models](https://docs.aws.amazon.com/bedrock/latest/userguide/custom-model-supported.html) <!-- model-ref-ok: fact is about this model -->
- [AWS Bedrock legacy model lifecycle](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html) <!-- model-ref-ok: fact is about this model -->
- [AWS Bedrock distillation prerequisites](https://docs.aws.amazon.com/bedrock/latest/userguide/prequisites-model-distillation.html) <!-- model-ref-ok: fact is about this model -->
- [Google Vertex tuning overview](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models) <!-- model-ref-ok: fact is about this model -->
- [Google AI Studio model tuning](https://aistudio.google.com/docs/model-tuning) <!-- model-ref-ok: fact is about this model -->
- [Microsoft Foundry training overview, updated 2026-11-17](https://learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview)
- [Microsoft Foundry reinforcement fine-tuning how-to, updated 2026-10-29](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning)
- [Fireworks fine-tuning docs](https://docs.fireworks.ai/fine-tuning/fine-tuning-models) <!-- model-ref-ok: fact is about this model -->
- [Fireworks Training API GA post, 2026-08-31](https://fireworks.ai/blog/training-api-general-availability) <!-- model-ref-ok: fact is about this model -->
- [Thinking Machines, on-policy distillation, 2025-10-27](https://thinkingmachines.ai/blog/on-policy-distillation/) <!-- model-ref-ok: fact is about this model -->
- [Thinking Machines, LoRA without regret, 2025-09-29](https://thinkingmachines.ai/blog/lora/) <!-- model-ref-ok: fact is about this model -->
- [Biderman et al., LoRA learns less and forgets less, arXiv 2405.09673, 2024-05-15](https://arxiv.org/abs/2405.09673)
- [Ovadia et al., arXiv 2312.05934, 2023-12-10](https://arxiv.org/abs/2312.05934)
- [Gekhman et al., arXiv 2405.05904, 2024-05-09](https://arxiv.org/abs/2405.05904)
- [Nori et al., Medprompt, arXiv 2311.16452, 2023-11-28](https://arxiv.org/abs/2311.16452) <!-- model-ref-ok: fact is about this model -->
- [Qi et al., arXiv 2310.03693, 2023-10-05](https://arxiv.org/abs/2310.03693) <!-- model-ref-ok: fact is about this model -->
- [Betley et al., emergent misalignment, arXiv 2502.17424](https://arxiv.org/abs/2502.17424)
- [Vishnubhotla et al., arXiv 2606.03648, 2026-06-02](https://arxiv.org/abs/2606.03648)
- [Wang et al., reward hacking in rubric-based RL, arXiv 2606.04923, 2026-06-03](https://arxiv.org/abs/2606.04923)
- [Wang, Iterate on an LLM, serve on an SLM, arXiv 2610.14576, 2026-10-10](https://arxiv.org/abs/2610.14576)
- [Bansal et al., arXiv 2606.10064, 2026-06-08](https://arxiv.org/abs/2606.10064)
- [Ma et al., arXiv 2605.21996, 2026-05-21](https://arxiv.org/abs/2605.21996)
- [METR, Recent frontier models are reward hacking, 2025-06-05](https://metr.org/blog/2025-06-05-recent-reward-hacking/)
- [Anthropic Alignment, Automated Weak-to-Strong Researcher](https://alignment.anthropic.com/2026/automated-w2s-researcher/)
- [Hamel Husain, Your AI product needs evals, 2024-03-29](https://hamel.dev/blog/posts/evals/)
