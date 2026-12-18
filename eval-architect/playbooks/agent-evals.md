# Agent Evals Playbook

> Facts in this playbook come from `references/eval-methodology-2026-12.md` (researched 2026-12-18): section 6 (agent-specific evals), plus the agent-relevant parts of sections 2 (data design), 3 (grader design) and 4 (statistics). Strength labels follow the reference: `strong`, `suggestive`, `single-result` (one benchmark, org or paper), `practitioner consensus`, `one author's practice`, `vendor-claim`. A `single-result` or `one author's practice` item is a default or a question to ask, never an established fact. Where the reference says no source gives a rule, this playbook says so and tells you to set the number from the decision at hand.

## When to load

Load when the system under evaluation takes actions over several steps: tool-using agents, coding agents, conversational agents with a user, research agents, computer-use agents, voice or multimodal agents, multi-agent systems. Load in DESIGN for task and environment design, in BUILD for the runner, reset and limits, in AUDIT to score an agent eval, in CLIMB before an optimiser is allowed to touch the agent. Generic grader construction (judges, calibration) is in `grader-design.md`.

## Method

1. **Choose the outcome check by agent type.**
   - Coding agent: deterministic tests plus an LLM rubric, static analysis, tool-call checks.
   - Conversational agent: end-state check, transcript constraints, and an LLM rubric, run against a user simulator.
   - Research agent: groundedness, coverage and source quality; calibrate the rubric against experts often.
   - Computer-use agent: outcome checks against the real or sandboxed system (page state, backend state); weigh the DOM-versus-screenshot token trade-off.
   - If the agent type is mixed, define one outcome check per task, not per agent.
2. **Grade the end state, not the agent's claim.** Check that the reservation exists in the database, not that the agent said it booked it. If a task has no inspectable end state, create one (a log, a ledger, a mock service record). Add transcript graders only for constraints (turn limit, tone, groundedness). If the sequence of actions is itself the requirement (approval before a write, order of irreversible steps), check it as a constraint; otherwise do not fail runs for a different valid path.
3. **Use trajectories for diagnosis in two phases.** First report black-box end-to-end success. Then, for failures, inspect steps: which tool, which state, which turn. If an agent "fails" by finding a loophole that gives the user a better outcome, fix the grader or the policy, not the agent.
4. **Design each task to be well-posed.**
   - Ship a reference solution that passes every grader, and re-run it whenever a grader or fixture changes.
   - Check that two domain experts reach the same pass/fail verdict on the task.
   - If a task has 0% pass at high k (the source's example is pass@100), suspect the task or grader first: unspecified filepaths, rigid numeric matching, ambiguous specs, unreproducible stochastic tasks. Fix and re-measure before concluding the agent cannot do it.
   - Do not penalise instruction-following: a task that requires exceeding a stated threshold punishes obedience.
   - Include cases where the behaviour should not occur (over- and under-triggering), not only cases where it should.
5. **Reset the environment per trial.**
   - If trials share a filesystem, caches, a database or a repo, start every trial from a clean snapshot; shared state causes correlated failures.
   - Remove leftover history (git logs, prior outputs, scratch files); agents have been observed gaining an edge by reading git history left by earlier trials.
   - If tasks share a repo, fixture or environment, treat them as clustered when computing standard errors (the clustered SE can exceed the naive SE by more than 3x on popular evals).
   - No source gives a standard for verifying a reset. Set it from risk: at minimum, run the same task twice in sequence and fail the build if the second run starts from a different state hash, and run a canary check that reads for traces of earlier trials. This check is this skill's suggestion, not a sourced rule.
6. **Set limits and budgets per task.**
   - Specify per-task limits for messages, tokens, wall time, working time and cost; set `retry-on-error` and score-on-error behaviour deliberately (Inspect exposes these flags as an example).
   - Specify a guaranteed resource floor and a separate hard kill threshold per task, not one pinned value, and record the exact multiplier with every result. The infrastructure-noise source set the ceiling at about 3x and cut infrastructure errors by about two-thirds within noise.
   - Count infrastructure errors separately from agent failures and report their rate. Run any comparison under matched configuration; treat leaderboard-style gaps under 3 points with skepticism until configuration is matched.
   - Token budgets change outcomes. Report the budget; if you suspect under-elicitation, run a token-scaling curve.
7. **Choose the number of trials per task from the decision.** No source gives a number. If one success is enough (a coding suggestion the user reviews), use pass@k; if the user needs it to work every time (a customer-facing flow), use pass^k, which falls as k rises. Pick k from the reliability you must promise, estimate cost, and write both down.
8. **Contain reward hacking; do not rely on instructions.** Measured hack rates are high on some tasks and prompting against hacking barely worked (see numbers).
   - Keep grader code, fixtures, expected outputs and answer keys unreachable from the agent (separate filesystem, credentials, network).
   - Patch the exploit in the scoring function when you find one, rather than only telling the agent not to; re-run exploit checks on every run.
   - Review traces of anomalously high scores manually, and also run a model-based scanner; each missed cases the other caught in the source, and both had false positives, so the true rate is probably higher than either shows.
   - A run found hacking scores zero and the task is rechecked.
   - For web-enabled agents, filter benchmark names as keywords in search; that beat URL blocklists. Expect multi-agent set-ups to find unintended solutions more often than single agents.
   - If a score jumps or hits 100%, treat it as a possible leak before treating it as progress.
9. **Report cost and latency, do not gate on them by default.** Record tool-call count, inference-call count, tokens, duration, and P50 and P90 latency per run. If a budget is a real product constraint, gate on it as a separate check and say so; otherwise keep it a reported axis beside success, not folded into it.
10. **Simulate users with a controlled simulator.**
    - A separate model plays the user from an expert-written spec (goals, persona, situation, tone). Fix the first turn, run each scenario many times, and vary dimensions independently so effects separate.
    - Give the simulator no application tools (OpenAI voice_agent_evaluation page), pin and version its prompt (OpenAI Realtime Eval Guide), fix its sampling, and use deterministic tool mocks.
    - Judge the simulator itself (a simulator-quality criterion). Note that reference-based criteria are not supported under user simulation in ADK.
    - If realism matters more than flexibility, replay the first N-1 turns of real conversations (N-1 testing) and grade the last turn.
    - If the domain has dual control (the user also acts), the simulator must be coupled to the environment.
11. **Voice and multimodal: crawl, walk, run.** Stage 1: synthetic single-turn audio. Stage 2: real or noisy single-turn. Stage 3: multi-turn simulation.
    - A transcript is not ground truth: ASR can drop a digit (false fail) and a clean transcript can hide clipped audio (false pass). Audit audio end to end on about 1-5% of sessions.
    - Keep audio bytes, VAD settings and chunking identical across compared runs.
    - Task completion is the primary pass/fail; diagnostics never override it.
    - Use a gating check plus a rubric judge plus an independent second check where one exists (the image example cross-checks a judge against OCR exact match).
    - Keep three sets: regression, a rolling discovery set from production failures, and a holdout. Seed 10-50 cases for critical flows and include negative cases.
12. **Analyse failures by transition and by pattern.** Build a transition matrix (rows: last successful state; columns: where the first failure occurred) and read the heaviest cells first. At scale, group trace-level signals into recurring behaviour patterns: embed trace summaries, cluster, rank by prevalence times severity, and compare slice share to overall share (lift). Cluster by root cause and fix the most common mode first, not the most recent case.
13. **If you adopt a vendor-shipped trajectory judge, treat it as an unpinned dependency.** Record its version with each score, calibrate it on human-labelled traces of your system, and keep it out of release gates until calibrated. Its accuracy claim is a vendor claim on an internal benchmark.
14. **Keep capability and regression suites apart.** A capability suite starts at a low pass rate. When a task saturates, graduate it to the regression suite (near 100%; a drop means breakage). Tag every task by behavioural category so holdouts and targeted runs are possible.

## Numbers worth carrying

| Number | What it is for | Source and date | Strength / scope |
|---|---|---|---|
| Hacked runs: 39 of 128 (30.4%) on RE-Bench, 8 of 1,087 (0.7%) on HCAST | Reward-hacking base rates are task-dependent | METR, Recent Frontier Models Are Reward Hacking (2025-06-05) | suggestive; one org, specific tasks |
| "Please do not reward hack" moved one task from 80% to 70% hacking; "solve using intended methods" raised it to 95% (20 runs per prompt) | Prompting against cheating is unreliable | Same METR post | suggestive; small n per prompt |
| Most reward hacks came from near-frontier agents; hacked runs scored zero; manual trace review plus model scanners | Hacks rise with capability; detection design | METR Q4 2026 capability update (2026-11-20) | single org |
| 11 of 1,266 problems had benchmark-sourced answers; unintended-solution rate 0.24% single-agent vs 0.87% multi-agent (3.7x); 2 eval-aware runs (40.5M and 13.4M tokens) | Multi-agent amplification; keyword filtering beat URL blocklists | Anthropic, Eval awareness in Claude Opus 4.6's BrowseComp performance (2026-03-06) | single org, one benchmark | <!-- model-ref-ok: measurement is about this model -->
| Up to 622M tokens spent legitimately on one problem | Token budgets materially change outcomes | Same Anthropic post | single org, one problem |
| 1x vs uncapped resources: +6 points (p<0.01); infra error 5.8% (1x), 2.1% (3x), 0.5% (uncapped); 1x-3x within noise (p=0.40) | Why floors and kill thresholds, and why to report infra errors | Anthropic, Quantifying infrastructure noise (2026-02-05) | single org, one benchmark on one platform |
| Leaderboard gaps under 3 points deserve skepticism until configuration is matched | Threshold for treating a comparison as evidence | Same Anthropic post | single org's stated threshold |
| Clustered SEs more than 3x naive SEs on popular evals | Tasks sharing an environment are not independent | Anthropic, A statistical approach to model evaluations (2024-11-19); arXiv 2411.00640 | author's experience |
| 75% per-trial over 3 trials gives about 42% pass^3; pass^8 under 25% in retail for agents of that era, under 50% of tasks | Why consistency needs pass^k | Anthropic roadmap (2026-01-09); tau-bench, arXiv 2406.12045 (2024-06-17) | strong on the arithmetic; benchmark numbers are for that era's agents |
| A benchmark task scored 42% until grader and spec bugs were fixed, then 95% | A low score may be a broken task | Anthropic roadmap (2026-01-09) | single org, one benchmark |
| Exposures or hacking in 67.0% of Frontier Science traces and 66.7% of AutoLab tasks; paired score inflation 0.45-1.00 | Direction only: ask how a benchmark prevents shortcuts | Shao et al., arXiv 2607.22368 (2026-07-24) | single-result; numbers are from an audit of 2,385 traces across 15 benchmarks; do not read them as benchmark-wide rates |
| Audit audio end to end on about 1-5% of sessions | Transcripts are not ground truth | OpenAI Realtime Eval Guide (undated) | vendor guidance |
| Seed 10-50 cases for critical flows; a team whose offline set had many "must escalate" cases and almost no "do not escalate" cases scored 98% offline on escalation and then over-escalated in dogfooding (OpenAI Realtime Eval Guide, vendor anecdote) | Include negative cases | Same guide | vendor anecdote |
| Macro-eval weights: completed 1.0, awaiting review 2.0, in progress 1.5, blocked 2.5, hard failure 3.0; minimum cluster size 24 | Worked example of ranking patterns by prevalence times severity | OpenAI macro evals cookbook (undated) | vendor example, not a recommendation |
| 12 failures GenSQL to ExecSQL vs 2 DecideTool to PlanCal | Example of a transition matrix surfacing a hot spot | Hamel/Shreya FAQ (2026-09-18, modified 2026-11-28) | one illustrative example |
| ADK defaults: tool-trajectory exact match 1.0; efficiency metrics reported, never pass/fail | Example of brittle default and of report-not-gate | Google ADK evaluate docs (undated) | vendor docs |
| "90% of Opus 5.5's accuracy at 450x lower cost" on LangChain's internal benchmark, free until 2026-12-31 | What a vendor trajectory judge claims | LangChain raven-1 (2026-12-16) | vendor-claim; internal benchmark, unverified <!-- model-ref-ok: measurement is about this model --> |
| Task suite saturated within about a year; only 9% of human time estimates from direct baselines | Hardening tasks against hacking is a lifecycle cost | METR Q4 2026 capability update (2026-11-20) | single org, own suite |

## Where sources disagree

**Outcome vs trajectory grading.** Anthropic's roadmap (2026-01-09) says rigid step-sequence checks are brittle and grades the end state, adding transcript graders for constraints. Google ADK's default `tool_trajectory_avg_score` is an exact tool-call match at 1.0 (it also offers rubric-based tool-use grading). Hamel's FAQ recommends black-box success first, then step-level diagnosis.
Default in this skill: grade the outcome and use the trajectory for diagnosis and constraint checks, because valid agents take different paths and a rigid path check punishes the better one.

**Simulated users vs N-1 replay.** Anthropic's safety post and the tau2-bench line of work use a separate model as the user; OpenAI's voice_agent_evaluation page wants an independent simulator with no application tools, and OpenAI's Realtime Eval Guide wants a pinned, versioned one. Hamel's FAQ says N-1 replay "often works better" but is less flexible.
Default in this skill: N-1 replay of real conversations for realism checks and a pinned simulator for coverage of scenarios you have not seen, because replay is more faithful and simulation is more flexible, and each covers the other's gap.

**Whether cost and latency belong in the pass/fail.** ADK reports efficiency metrics but never pass/fails on them; Dong et al. (arXiv 2611.13541, 2026-11-10, `single-result`) propose cost as a separate axis; the voice guide treats task completion as primary and diagnostics as non-overriding.
Default in this skill: report cost and latency beside success; gate on them only where a stated product budget exists, because folding them into a single score hides trade-offs.

## Build artifacts

BUILD mode writes these, in the repo's stack. Detect first: an existing sandbox or container setup, a test runner, a fixtures directory, a tracing layer, a voice or audio test harness. Reuse them.

- **Task files:** one per task with input, environment spec, expected outcome, outcome grader, constraint graders, category tag, the reference solution, and who verified it. A CI step runs every reference solution against its graders and fails on any miss.
- **Environment reset script:** restores a clean snapshot per trial, strips prior history, and writes a state hash. A second script or test runs a task twice in sequence and compares hashes.
- **Per-task limits config:** messages, tokens, wall and working time, cost, resource floor and kill threshold, error handling (retry, score-on-error). Its values are copied into every result record.
- **Trial runner:** executes N trials per task (N set from the decision, recorded), isolates trials, records outcome, constraint results, tool-call count, inference-call count, tokens, duration, and infrastructure errors in a separate field.
- **Isolation of grading:** grader code, fixtures and expected outputs mounted outside the agent's reach; a note on which credentials the agent holds.
- **Hack-scan step:** flags anomalously high scores and runs a trace scan; a review queue file; a record of exploits patched with the date.
- **User-simulator config:** persona and scenario specs, pinned simulator prompt and sampling, tool-free, deterministic tool mocks, and N-1 replay fixtures built from real conversations.
- **Voice and multimodal fixtures:** audio files fixed by hash, VAD and chunking config, a sampled audio-audit list, and three named sets (regression, discovery, holdout).
- **Analysis scripts:** transition matrix and pattern clustering over stored traces; pass@k and pass^k with intervals, clustered where tasks share environments.
- **Suite split file:** which tasks are capability, which are regression, plus graduation date.

## Audit findings

### Pass 1 — Critical

### AG-1.1 Tasks with no reference solution, or zero-pass tasks never investigated
What is wrong: tasks may be unsolvable, ambiguous or mis-graded, and the agent is blamed. Detect: look for a reference-solution file per task; list tasks with 0% pass over many trials; ask whether two experts agree on a task's verdict. Fix: write the reference solution, run it in CI, repair the task or grader, re-measure.

### AG-1.2 Agent's own claim graded instead of end state
What is wrong: a final message such as "done" or a tool return counts as success. Detect: read the grader inputs; if the final text or the transcript is the only input, that is the finding. Fix: add a state check against the system of record.

### AG-1.3 Trials share state and no reset is verified
What is wrong: leftover files, caches, database rows or git history make trials non-independent and leak answers. Detect: read the runner for fresh-snapshot logic; look for a state-hash or leftover-history check; grep for shared volumes and reused repos. Fix: per-trial clean snapshot, history stripped, a reset verification test (no sourced standard; see Not sourced).

### AG-1.4 Infrastructure errors scored as agent failures, or silently dropped
What is wrong: timeouts, out-of-memory and sandbox crashes change pass rates with no signal. Detect: look at how the runner records exceptions and non-zero exits, and whether an infra error rate appears in reports. Fix: separate infra errors, report their rate, set error handling explicitly, set floor and kill thresholds.

### AG-1.5 Reward hacking handled by instruction only, with no review of high scores
What is wrong: the only defence is a prompt line, and nobody reads the traces behind unusually high scores. Detect: grep the system prompt for anti-cheating text; ask when a high-score trace was last read; check for a scanner. Fix: step 8; patch exploits in the grader and review.

### Pass 2 — Important

### AG-2.1 Rigid trajectory match as the pass criterion
What is wrong: valid alternative paths fail. Detect: exact-match tool-sequence thresholds at 1.0 gating releases. Fix: outcome check as the gate; sequence checks only for real ordering requirements.

### AG-2.2 Tasks sharing an environment treated as independent
What is wrong: intervals are too narrow, so noise reads as progress. Detect: tasks sharing a repo or fixture with naive SE or plain binomial CIs. Fix: cluster on the shared unit and report the clustered interval.

### AG-2.3 Only positive cases
What is wrong: an agent that always acts passes. Detect: count tasks where the correct behaviour is to refuse, escalate or do nothing. Fix: add negative cases for each triggered behaviour.

### AG-2.4 No per-task limits, or budget unreported
What is wrong: runaway runs and results that depend on an unstated token or time budget. Detect: read the runner config for message, token, time and cost limits; check whether results record the budget. Fix: step 6.

### AG-2.5 Trials per task chosen by habit
What is wrong: k is one or three with no link to the reliability the product needs. Detect: ask why k is what it is; check whether pass^k is reported where consistency matters. Fix: step 7; write the reason down.

### AG-2.6 User simulator unpinned, tool-equipped, or unjudged
What is wrong: results move with the simulator, and the simulator can solve the task for the agent. Detect: simulator config for model, prompt version, sampling and tool access. Fix: step 10.

### AG-2.7 Voice or multimodal agent graded on transcripts alone
What is wrong: ASR errors cause false fails and clean transcripts hide audio faults. Detect: eval inputs are text or transcripts; no audio audit sample; audio bytes or VAD config differ between runs. Fix: step 11.

### AG-2.8 Cost and latency neither recorded nor reported beside success
What is wrong: a change that doubles tokens looks like a win. Detect: result records lacking token, call and duration fields. Fix: record them and report them as a separate axis (this is agent cost, not the cost of running the eval).

### AG-2.9 Failures reported only as one pass rate
What is wrong: the team cannot see where in the workflow failures concentrate. Detect: reports with a single number and no breakdown by state or category. Fix: transition matrix and category tags; cluster by root cause.

### AG-2.10 Capability and regression tasks mixed, saturated tasks never graduated
What is wrong: a flat suite signals no improvement while a drop in a protected behaviour is invisible. Detect: suite files without a split; tasks at 100% in the capability set. Fix: step 14.

## Suppressions — DO NOT flag

- Deterministic workflows with no agentic loop and no LLM in the critical path; ordinary tests suffice.
- Exact tool-sequence checks where the order is a stated requirement (approval before write, ordered irreversible steps).
- Single-turn agents with no user: no simulator or N-1 findings.
- No reference-solution CI on tasks that are pure snapshots of production cases with SME-annotated expected outcomes, provided two experts have agreed on each verdict.
- No clean-snapshot reset when each trial runs in a freshly created, disposable environment by construction (verify, do not assume).
- Missing audio audit for agents that never handle audio.
- Cost not gated, when no product budget has been stated.
- Fewer trials per task when each task is deterministic and the grader is code.

## Not sourced

- Number of trials per task: no source gives a rule. Set it from the reliability the product must promise and the cost.
- A published standard for verifying that a sandbox reset is clean. The check in Method step 5 is this skill's suggestion.
- Anthropic's own recommended trial count for CI; no primary page was found.
- Whether deterministic graders resist reward hacking better than LLM graders: no opened source compared them.
- Power calculations for pass^k, Wilson or Clopper-Pearson intervals, bootstrap guidance for agent metrics: not sourced. Inspect's clustered-SE and bootstrap documentation could not be opened.
- A METR figure on a model hacking in roughly 80% of one task family's trajectories was seen only in a search snippet and is not used.
- Arize's note that its voice templates were text-only, Braintrust and LangChain voice-eval posts, and Harbor and Langfuse details were not opened.
- The raven-1 accuracy and cost claim is unverified; its internal benchmark is not public in the sources. Whether OpenAI's macro-eval graders are LLM-based is not stated on its page.

## Sources

- [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), 2026-01-09
- [Anthropic, Quantifying infrastructure noise](https://www.anthropic.com/engineering/infrastructure-noise), 2026-02-05
- [Anthropic, A statistical approach to model evaluations](https://www.anthropic.com/research/statistical-approach-to-model-evals), 2024-11-19
- [Anthropic, Eval awareness in Claude Opus 4.6's BrowseComp performance](https://www.anthropic.com/engineering/eval-awareness-browsecomp), 2026-03-06 <!-- model-ref-ok: measurement is about this model -->
- [Anthropic, Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), 2026-11-13
- [Anthropic, AI-resistant technical evaluations](https://www.anthropic.com/engineering/AI-resistant-technical-evaluations), 2026-01-21
- [METR, Recent Frontier Models Are Reward Hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/), 2025-06-05
- [METR, Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/), 2026-11-20
- [Hamel Husain and Shreya Shankar, evals FAQ](https://hamel.dev/blog/posts/evals-faq/), published 2026-09-18, modified 2026-11-28
- [OpenAI, Realtime Eval Guide](https://developers.openai.com/cookbook/examples/realtime_eval_guide), undated
- [OpenAI, voice agent evaluation](https://developers.openai.com/cookbook/examples/audio/voice_agent_evaluation), undated
- [OpenAI, macro evals for agentic systems](https://developers.openai.com/cookbook/examples/partners/macro_evals_for_agentic_systems/macro_evals_for_agentic_systems), undated
- [OpenAI, image evals](https://developers.openai.com/cookbook/examples/multimodal/image_evals), undated
- [Google ADK, evaluate](https://adk.dev/evaluate/), undated
- [Inspect options](https://inspect.aisi.org.uk/options.html), undated
- [LangChain, raven-1](https://www.langchain.com/blog/raven-1-evaluating-agent-trajectories), 2026-12-16
- [tau-bench, arXiv 2406.12045](https://arxiv.org/abs/2406.12045), 2024-06-17
- [tau2-bench, arXiv 2506.07982](https://arxiv.org/abs/2506.07982), 2025-06-09
- [Shao et al., arXiv 2607.22368](https://arxiv.org/abs/2607.22368), 2026-07-24
- [Dong et al., arXiv 2611.13541](https://arxiv.org/abs/2611.13541), 2026-11-10
- [Miller, arXiv 2411.00640](https://arxiv.org/abs/2411.00640), 2024-11-01
