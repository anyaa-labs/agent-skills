# Model Training for Application Builders — primary-source sweep, researched 2026-12-18

> **Provenance:** Researched 2026-12-18 in one primary-source sweep of the model-training
> surface for builders: fine-tuning, distillation, reinforcement fine-tuning and the
> decision between them, across OpenAI, Anthropic (direct and Bedrock), Google, Microsoft,
> AWS and open-weight hosts and labs. Window: 2026-09-08 to 2026-12-18; the sweep marks
> items dated after 2026-09-08 **[NEW since 09-08]**. **44 primary pages were successfully
> fetched**, counted from the sweep's raw source log: the 32 URL entries under FETCHED plus
> the 12 arXiv abstract pages listed on one line. The nine entries under FAILED (404s,
> redirects not followed, and pages that returned only a title) and every search-only entry
> are not counted. Two OpenAI guide URLs that resolve to the same content are counted as two
> URLs. Primary sources only: provider-owned docs, pages and licences, lab-owned posts, arXiv
> abstract pages, one author-owned practitioner post, and one community-forum post that the
> sweep labels secondhand and does not rely on.
>
> **Tool caveat:** page fetches returned an extraction of each page rather than raw text, so
> exact numbers and field names were transcribed from extractions. For the two load-bearing
> OpenAI facts the sweep also pulled the raw HTML and confirmed the text (see its section
> 2.1).
>
> **Provider training surfaces changed materially inside the window, so every availability
> statement in this file must be re-verified on the provider's own page before acting.**
>
> **This file supersedes nothing.** Read it together with `agent-engineering-landscape-2026-12.md`
> and `model-landscape-2026-12.md`, and with the 2026-09 files. Where this file and the 2026-09
> files conflict on a dated fact, the newer file wins. Two cross-file annotations that touch
> this sweep (OpenAI's 2027-01-06 date, and Anthropic's fine-tuning and distillation
> sourcing) are recorded under "When two sweeps disagree" in
> `agent-engineering-landscape-2026-12.md`. Strength labels (`strong` / `suggestive` /
> `single-result`) are used as the sweep wrote them, with scope; none was upgraded here.


> Provenance: WebSearch to discover, WebFetch to open. Every claim below rests on a page in the Raw source log marked FETCHED. WebFetch returns a small-model digest of each page, not raw text, so quotes are as relayed by that digest; for the two load-bearing OpenAI facts I also pulled the raw HTML with curl and confirmed the text (see 2.1). Date window note: the previous landscape file covers 2026-06-08..2026-09-08; items dated after 2026-09-08 are marked **[NEW since 09-08]**. Strength labels: strong / suggestive / single-result, with scope.

## Headline (what changed for builders)

1. **[NEW since 09-08] OpenAI's self-serve fine-tuning API and dashboard shut down on 2026-12-15 (three days before this sweep).** Existing fine-tuned models keep serving until their base model shuts down. The Evals API/dashboard, Datasets, prompt optimizer and eval graders shut down 2026-11-30 (replacement named: Promptfoo). OpenAI's current "Model optimization" guide is now only evals -> prompt engineering -> few-shot, and its section on fine-tuning is titled "Alternatives to fine-tuning". Sources 2.1.
2. **Managed fine-tuning is contracting outside OpenAI too.** Fireworks: managed SFT/DPO and RFT no longer accept new jobs; moved to a Training API (custom loop, LoRA/full-param, RL). Gemini API/AI Studio has had no tunable model since May 2025; tuning lives on Vertex ("Gemini Enterprise Agent Platform"). Bedrock Claude fine-tuning exists only for Claude 3 Haiku, which hit EOL 2026-09-10; Bedrock distillation is "not currently available for Anthropic models... no confirmed timeline".
3. **The growth area is RL with graders / custom training loops on open-weight models** (Bedrock RFT Dec 2025, Vertex RLFT, Foundry Programmed Training, Tinker, Fireworks Training API). Every provider page for these tells builders to test the grader adversarially because reward hacking is the named failure mode.

---

## 1. The decision: prompt vs RAG vs fine-tune vs distill vs RFT

**1.1 Sequence and prerequisite (strong across providers, guidance not measurement).** All provider guides put an eval set and a prompt baseline before any training.
- OpenAI, Model optimization guide (developers.openai.com/api/docs/guides/model-optimization, fetched 2026-12-18; page post-dates 2026-12-15). Workflow: choose examples that reflect production and define what a good response looks like; run a baseline; change instructions/context and compare "on held-out examples". "The prompt engineering process may be all you need". Fine-tuning is no longer offered; "If you saved your training data, try few-shot prompting."
- Anthropic, Prompt engineering overview (platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview, undated, fetched 2026-12-18). Assumes (1) clear success criteria, (2) a way to test empirically, (3) a first-draft prompt. "Not every success criterion or failing eval is best solved by prompt engineering. For example, you can sometimes improve latency and cost more easily by choosing a different model." (Anthropic offers no first-party fine-tuning page; see 2.2.)
- Google, Vertex tuning overview (docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models, undated, fetched): "Start with prompting... Fine-tune if you need more performance or need to fix recurring errors." "Evaluate where the model fails before adding more data. Data quality matters more than volume." Training data "should match the prompts, format, and context the model will see in production."
- Microsoft Foundry, Training overview (learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview, updated 2026-11-17, fetched): "Benefits aren't guaranteed; held-out evaluation helps you compare the fine-tuned model with your baseline." Training "doesn't replace retrieval for current information or application-level safety controls." Lists when training helps: more examples than fit in a prompt, less prompt overhead (lower tokens/latency), consistent style/schema, tool selection and argument accuracy, using retrieved context well, specialising a smaller model from teacher-generated examples.
- Practitioner (author-owned): Hamel Husain, "Your AI Product Needs Evals" (hamel.dev/blog/posts/evals/, 2024-03-29, fetched). "eval systems unlock the ability to fine-tune and debug"; "99% of the labor involved with fine-tuning is assembling high-quality data"; reuse eval infrastructure and trace review to curate fine-tuning data. (Pre-window; opinion from practice, single practitioner.)

**1.2 Which technique for which gap — AWS Nova best-practices (docs.aws.amazon.com/nova/latest/nova2-userguide/nova-hp.html, undated, fetched; AWS-owned, guidance not measurement).**
- "If you can point to 'the right answer,' use SFT. If you need new knowledge, use RAG. Use RFT only after you have a solid baseline and a robust, fast, hard-to-exploit reward function."
- SFT "changes behavior, not knowledge"; "as few as a few hundred examples"; "data quality, consistency, and deduplication matter more than raw volume"; "If your needs or content change frequently, rely on retrieval and tool use rather than retraining."
- Do not use RFT when: reliable labels are cheap (SFT is "simpler, cheaper, and more stable"); the gap is knowledge; reward is "noisy, sparse, easy to game, or expensive"; baseline is near-zero (bootstrap with SFT first); task has a single correct answer or strict schema; tight latency/cost budgets cannot absorb sampling; safety constraints are not crisp enough to encode in the reward.
- Bedrock RFT page (docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html, undated, fetched): "Begin with 100-200 examples, validate reward function correctness"; if baseline reward is consistently 0% do SFT first; if over 95% "RFT might be unnecessary"; watch for training reward up while validation reward down, plateau below 0.15, rising variance. Vendor claim "up to 66% on average" improvement over base models is an AWS marketing figure with no scope given; treat as single-result/unverified.
- Google data-size guidance (same Vertex page): SFT hundreds to thousands of labeled examples (about 100+ a reasonable start); preference tuning hundreds to thousands of pairs; RLFT "dozens to a few hundred prompts" with reference metadata. RLFT suits multi-step reasoning and verifiable tasks (code, SQL); SFT suits strict formatting, classification, extraction, domain style.

**1.3 Knowledge goes to retrieval, not weights (strong-ish, academic).**
- Ovadia et al., "Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs", arXiv 2312.05934, submitted 2023-12-10 (v3 2024-01-30), fetched. Unsupervised fine-tuning gave some gain but RAG "consistently outperforms it", for both seen and new knowledge. Scope: unsupervised FT on knowledge-intensive QA across several topics; 2023-era models.
- Gekhman et al., "Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?", arXiv 2405.05904, 2024-05-09 (EMNLP 2024), fetched. New-fact examples are learned slowly and once learned raise hallucination roughly linearly; fine-tuning mainly teaches use of existing knowledge. Scope: controlled closed-book QA. Suggestive-to-strong (peer-reviewed, one setup).

**1.4 Operational recipe from a production report (single-result).** Wang, "Iterate on an LLM, Serve on an SLM", arXiv 2610.14576, 2026-10-10, NeurIPS 2026 AABA4ET workshop paper, fetched **[NEW since 09-08]**. Workflow: converge behaviour by prompting a frontier model on live production traffic; then distil the recorded decisions into a small model by SFT. See 3.2 for numbers and caveats.

---

## 2. What is actually offered (provider pages only; verified 2026-12-18)

### 2.1 OpenAI **[NEW since 09-08: shutdown]**
- Deprecations page (developers.openai.com/api/docs/deprecations, fetched). Rows: "Self-serve fine-tuning API and dashboard" shut down **Dec 15, 2026** (notice May 7, 2026; replacement "Use existing models and manage checkpoint access"). "Evals API and dashboard, Datasets, prompt optimizer, and graders for eval workflows" shut down **Nov 30, 2026** (notice Jun 3, 2026; replacement Promptfoo). Fine-tuning job creation for organisations that never ran a job ended May 7, 2026; organisations with no inference on a fine-tuned model in 60 days lost job creation Jul 2, 2026. After Dec 15, `/v1/fine_tuning/jobs` and subpaths, checkpoint permissions creation, `/v1/fine_tuning/alpha/graders/run|validate`, and `/v1/fine_tuning/model_limits` return HTTP 410. "Fine-tuned versions of the models listed above follow the same shutdown schedule as their underlying base models." The page has no row for reinforcement fine-tuning, distillation or stored completions.
- Model optimization and Fine-tuning guide URLs (developers.openai.com/api/docs/guides/model-optimization and .../fine-tuning; both resolve to the same content): "The self-serve fine-tuning API and dashboard shut down on December 15, 2026. You can continue to use existing fine-tuned models for inference until their base models shut down." Recommends "Start with gpt-6.3-astra for new work" (confirmed in raw HTML via curl, not only the digest). Distillation appears only as the title of an expert video.
- Changelog (developers.openai.com/api/docs/changelog, fetched): Dec 15, 2026 shutdown entry ("You can no longer create jobs or retrieve job history"); Jun 3, 2026 deprecation of "reusable prompt objects, the Evals platform, and Agent Builder"; no stated reason for either.
- OpenAI Developer Community post dated 2026-05-08 (community.openai.com/t/openai-s-self-serve-fine-tuning-availability/1380481, fetched). Posted by a community user quoting an email attributed to OpenAI: "winding down the fine-tuning API and platform"; existing active customers could run training jobs "through January 6, 2027" per that email. **This conflicts with the Dec 15, 2026 date on OpenAI's own docs**; the docs (developers.openai.com) govern, the forum post is secondhand. No reason is stated anywhere I could open.
- RFT history (changelog): RFT launched 2025-05-07; distillation platform 2024-10-01; DPO 2024-12-17; image fine-tuning 2024-10-01. All of this is now closed to new self-serve use.
- The RFT guide URL (.../guides/reinforcement-fine-tuning) now resolves to API reference only; its grader types (string_check, text_similarity, python, score_model, multi, label_model) are documented but "This operation shut down for self-serve fine-tuning on December 15, 2026."
- Microsoft Foundry hosts OpenAI models separately (see 2.6): fine-tuning of gpt-4o, gpt-4.1 family, o4-mini (RFT), gpt-5 RFT by invitation only. That is a Microsoft page; OpenAI-side availability is closed.

### 2.2 Anthropic (direct API and Bedrock)
- No first-party fine-tuning page found. Anthropic's blog "Fine-tune Claude 3 Haiku in Amazon Bedrock" (claude.com/blog/fine-tune-claude-3-haiku, published 2024-07-10, updated 2024-11-01 "generally available", fetched): text-only, up to 32K context, US West (Oregon). Reported: SK Telecom "73% increase in positive feedback" and 37% KPI improvement (vendor-reported customer result, single-result); Anthropic's own moderation test 81.5% -> 99.6% accuracy and -85% tokens per query (vendor-reported, single-result, narrow classification task).
- Bedrock supported-models page (docs.aws.amazon.com/bedrock/latest/userguide/custom-model-supported.html, fetched): the only Anthropic entry is Claude 3 Haiku (us-west-2). The Bedrock Legacy lifecycle page (fetched) lists Claude 3 Haiku EOL **2026-09-10** in the main regions (so the one fine-tunable Claude is retired there; later EOL dates of Nov 13/27 2026 apply to listed regions). Sonnet 4.5, Opus 4.1, Opus 4.5 etc. have legacy/EOL dates between 2027-01 and 2027-05; none is listed as fine-tunable.
- Bedrock distillation prerequisites page (docs.aws.amazon.com/bedrock/latest/userguide/prequisites-model-distillation.html, fetched): "Distillation is not currently available for Anthropic models on Amazon Bedrock. There is no confirmed timeline for when Anthropic distillation will be restored." Current teacher/student pairs are Nova (Pro/Premier -> Lite/Micro/Pro) and Meta Llama 3.1/3.3 families. **[Check: Llama 3.x models in these tables are on the Legacy list with EOL 2027-03-30.]**
- Anthropic's use-restriction on outputs: see 3.3.

### 2.3 Google (Vertex AI / "Gemini Enterprise Agent Platform"; Gemini API)
- Vertex tuning overview (fetched): SFT on Gemini 3.8 Flash, 3.5 Flash-Lite, 3.5 Flash, 3.1 Flash-Lite, 2.5 Pro, 2.5 Flash-Lite, 2.5 Flash. Preference tuning: 2.5 Flash-Lite and 2.5 Flash. RLFT (reinforcement learning fine-tuning): 3.5 Flash and 3.1 Flash-Lite, with scorers by string match, a Gemini autorater, code execution or a Cloud Run endpoint. Distillation not covered on that page. No deprecation note on that page.
- Gemini API / AI Studio (aistudio.google.com/docs/model-tuning, redirected from ai.google.dev, fetched): "With the deprecation of Gemini 1.5 Flash-001 in May 2025, we no longer have a model available which supports fine-tuning in the Gemini API or AI Studio"; tuning is supported in the Gemini Enterprise Agent Platform. Fate of existing tuned models on base retirement: **no official answer found** (see Could not source).

### 2.4 AWS (Bedrock, Nova)
- Bedrock fine-tuning table (fetched): fine-tunable models include Nova 2 Lite, Nova Canvas/Lite/Micro/Pro, Titan Image Generator v2, Titan Multimodal Embeddings, Claude 3 Haiku, and Llama 3.1 8B/70B, 3.2 1B/3B/11B/90B, 3.3 70B. Note the Llama 3.2 11B/1B/3B/90B EOL date was 2026-07-07 and Llama 3.1/3.3 70B legacy 2026-09-30, EOL 2027-03-30 (Legacy page): the list on the supported-models page includes models already EOL or legacy.
- Bedrock RFT (Dec 3, 2025 doc-history entry "Added new reinforcement fine-tuning"; fetched): RFT models are Nova 2 Lite, gpt-oss-20B, Qwen3 32B. Method is GRPO; rewards from Lambda custom code or model-as-judge; can use existing API invocation logs as training data. Doc history entry dated **2026-02-17**: "Added support for fine-tuning open-weight models using OpenAI-compatible APIs" including RFT jobs through OpenAI SDK endpoints (a search snippet said Feb 27; the opened page says Feb 17). Doc history entry 2025-10-16: a previously customised model can be the base for further customisation. 2025-11-19: custom model import supports gpt-oss.
- Nova 2 customisation on SageMaker HyperPod (nova-hp.html, fetched): SFT (LoRA or full rank), RFT, CPT; minimum 4 x P5.48xlarge (16 or 32 GPUs) for SFT, 2 x P5.48xlarge (16 GPU, LoRA) up to 8 instances (64 GPU) for RFT on HyperPod. Cost-relevant: it is a cluster commitment, not a per-token API.
- Bedrock lifecycle rules for custom models (model-lifecycle.html and model-lifecycle-legacy.html, fetched): once a base model is Legacy, "you cannot create new fine-tuning jobs on that model" and cannot create new Provisioned Throughput; existing on-demand deployments and PT endpoints created earlier continue; after EOL requests fail. Models launched on or after 2026-09-07 follow a new policy with a 6-month or 45-day Legacy period (6-month for most). Existing customers "may lose access after 15 days of inactivity" on Legacy models. Extended-access phase may carry higher provider-set pricing.

### 2.5 Open-weight hosts and labs
- Thinking Machines, Tinker (tinker-docs.thinkingmachines.ai, fetched, undated): cloud training API where you write the loop locally; SFT, RL (GRPO, PPO), DPO, distillation; "28+" models from about 1B to 1T+ params, dense and MoE, text and vision. The page lists but I could not read pricing, model list, or deprecations (those sub-pages returned 404 or were not opened). The on-policy distillation post (2026-06 update) records Qwen3 models "retired from Tinker", recipes moved to Qwen3.5-9B -- a concrete example of a hosted base-model retirement forcing a recipe rewrite.
- Together AI fine-tuning overview (docs.together.ai/docs/fine-tuning-overview, undated, fetched): LoRA default ("faster, cheaper, and the right choice for most use cases"), full fine-tuning, SFT default, DPO; RL via a separate post-training product billed per GPU-minute; vision-language fine-tuning supported; models served on dedicated endpoint or downloaded; billed on training tokens plus dedicated hosting. No data-volume guidance on that page; serverless multi-LoRA not described there.
- Fireworks (docs.fireworks.ai/fine-tuning/fine-tuning-models, fetched; blog fireworks.ai/blog/training-api-general-availability, dated 2026-08-31, fetched) **[announcement just before the 09-08 cutoff]**: "Managed SFT and DPO no longer accept new jobs"; existing trained models stay deployable; RFT referenced only as a legacy path (a search snippet from Fireworks docs states managed RFT is also closed to new jobs; I did not open that page). Training API GA: custom Python loop on Fireworks distributed training/rollout infra; LoRA on Serverless (per token) or Dedicated (per GPU-hour); full-parameter only Dedicated after consultation. Vendor-reported customer numbers (single-result, vendor marketing): Harvey fine-tuned Kimi K3 19.7% all-pass on LAB vs 10.8% base "at effectively flat cost per task"; Vercel 93% error-free generation and 40x latency improvement; Heidi 3.5x lower latency; Factory ~70% secrets caught at 5% false-alarm vs ~59% for GPT-5.5. LoRA rank default 8, max 128 in firectl.
- Microsoft Foundry (learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview, updated 2026-11-17, fetched) **[NEW since 09-08]**: Managed Training (SFT/DPO/RFT with graders; distillation "through teacher-generated SFT data") and Programmed Training (preview, access approval; custom losses/rewards/rollouts). Supported list includes gpt-4o, gpt-4.1 family (SFT, DPO), o4-mini (RFT), gpt-5 (RFT, invitation only), gpt-oss-20b/120b, Qwen3-32B, Qwen3.6-35B-A3B and Qwen3.8-27B (preview, SFT/RFT), Llama-3.3-70B (SFT), Ministral-3B, MAI-Code-1.1-Flash (RFT, preview). Deployment: serverless hosted, or managed compute with LoRA adapters ("remains a preview capability"). Training types Standard/Data zone/Global/Developer differ in data residency and pre-emption.
- Mistral: docs.mistral.ai/capabilities/finetuning/ returned 404 when fetched; only search snippets exist. **Could not source current Mistral fine-tuning offering** (see below).
- Meta Llama and Qwen/DeepSeek: model availability covered via host tables above; licences in 3.3.

### 2.6 Adapter serving / vision / audio (what the pages state)
- LoRA adapters served on dedicated base: Foundry managed compute (preview). Fireworks "multi-LoRA deployments" referenced but undescribed. Together dedicated endpoint.
- Vision fine-tuning: Together (VLMs), Foundry (region note about vision), OpenAI image fine-tuning (2024, now closed), Tinker (vision support). Audio fine-tuning: no provider page opened; a 2026 paper on audio LLM safety under benign fine-tuning exists (see 6.3) but no provider offering was confirmed. **Could not source.**

---

## 3. Distillation into a small/open model

**3.1 Provider mechanisms.** Bedrock Model Distillation (teacher/student must be pairs in the table; "Choose a teacher model that's significantly larger and more capable... whose accuracy you want to achieve"; "choose a model that's already trained on tasks similar to your use case"); Foundry (teacher-generated SFT data); OpenAI distillation (closed); Tinker (distillation recipes). Source: pages in 2.

**3.2 Reported results.**
- Thinking Machines, "On-Policy Distillation" (thinkingmachines.ai/blog/on-policy-distillation/, 2025-10-27, June 2026 update noted, fetched). Student samples, teacher grades each token (per-token reverse KL). Qwen3-8B-Base student, Qwen3-32B teacher: 400K-prompt SFT about 60% AIME'24 vs on-policy distillation about 70% in about 150 steps. Cost table: Qwen3 RL 17,920 GPU-hours vs distillation 1,800 (numbers for RL cited from the Qwen report, not the authors' runs). Their own FLOPs estimate: 9-30x cheaper than extrapolated SFT. Continual-learning result: after mid-training on new documents, chat/instruction-following (IF-eval) fell from 85% to 45%; mixing 30% chat data recovered to 79%; adding on-policy distillation from the earlier model brought it to 83% while keeping the new-knowledge score (41% vs 43%). Limits stated by authors: needs teacher behaviour within student support; compute comparisons are rough. Strength: suggestive (one lab, math reasoning plus one internal assistant benchmark, open-weight Qwen3).
- Wang, arXiv 2610.14576 (2026-10-10, workshop): LoRA Qwen3-8B on 11.6k recorded teacher (GPT-5.4-nano) decisions; student agreement with recorded teacher labels 0.913; teacher self-agreement on re-run 72.7%; blinded scheduler preference on disagreements 48 student vs 29 teacher; about 2.5x lower median latency; cost "a fraction", no dollar figure. Caveats from the paper's scope: one domain, one binary decision, agreement is not correctness, no false-negative rate on unsafe cases. Single-result.
- Bansal et al., arXiv 2606.10064 (2026-06-08), Qwen3-4B shopping agent from ShoppingBench trajectories: 18.0% base -> 42.7% held-out ASR; synthetic-data SFT-only baseline 43.6% ("within single-problem noise"); target SFT+GRPO bar 48.7%; pass@8 53.3% vs pass@1 34.8%. Single-result; benchmark-specific.
- Ma et al., arXiv 2605.21996 (2026-05-21), SWE agents: outcome-filtered SFT on teacher trajectories passes on "final-outcome and intermediate flaws"; patch-guided curation (1.8k SWE-Gym instances) gave up to +10.8 Pass@1 on SWE-bench Verified and about -15% inference cost vs outcome-filtered SFT. Single-result, benchmark-specific.
- Fireworks customer results (2.5) are vendor-reported.

**3.3 Licence / ToS constraints on using outputs to train (read the specific text).**
- Anthropic: Help Center "Can I use my Outputs to train an AI model?" (support.claude.com/en/articles/12326764, dated 2026-03-16, fetched): allowed to train non-competing models (examples listed: sentiment analysis, categorisation, summarisation, extraction, semantic search, anomaly detection); not allowed to train models that compete with Anthropic's or help a third party do so; the digest of the page also lists building general-purpose chatbots/open-ended text generation models. Commercial Terms (anthropic.com/legal/commercial-terms, effective Jun 17, 2025, fetched) section D.4: may not "access the Services to build a competing product or service, including to train competing AI models". Reading: Anthropic's text covers competing products/services, not only models. Not legal advice.
- OpenAI Services Agreement (openai.com/policies/services-agreement/, effective 2026-01-01, fetched) 3.3(e): may not "use Output to develop artificial intelligence models that compete with OpenAI's products and services", subject to a "Permitted Exception". Effective date vs the shut down of its distillation product (2.1): the clause remains.
- Meta Llama 4 licence (raw.githubusercontent.com/meta-llama/llama-models/main/models/llama4/LICENSE, effective 2025-04-05, fetched): if you use Llama Materials "or any outputs or results" to "create, train, fine tune or otherwise improve an AI model, which is distributed or made available, you shall also include 'Llama' at the beginning of any such AI model name"; 700M MAU threshold requires a licence from Meta; Acceptable Use Policy applies. (Version-specific; Llama 2/3 had stricter output-training limits per search snippets, not opened.)
- DeepSeek-V3 model licence (raw.githubusercontent.com/deepseek-ai/DeepSeek-V3/main/LICENSE-MODEL, v1.0 dated 2023-10-23, fetched): "Derivatives" expressly include "distillation methods entailing the use of intermediate data representations" and synthetic data used to train another model; use-based restrictions (Attachment A) must be passed downstream; "DeepSeek claims no rights in the Output". Applies to the DeepSeek model licence as stored in that repo; individual later releases may use different licences (not checked).
- Qwen: Hugging Face card for Qwen3-8B states "apache-2.0" (huggingface.co/Qwen/Qwen3-8B, fetched; the card is the model owner's page). The raw LICENSE URL I tried 404'd. Later Qwen3.x and Qwen3.5/3.6/3.8 licences not checked.
- Provider implication for builders: the cheapest frontier-to-small distillation path (Claude or GPT outputs into your own app-specific model) is permitted by the quoted text only if the resulting model is not "competing"; the line is the vendor's, and the Anthropic page above states "using Outputs as training targets" among prohibited items per the fetched digest. Treat as a legal review item, not an engineering decision.

---

## 4. Training-data design

- **Separation (strong, provider-stated):** Foundry RFT how-to (learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning, updated 2026-10-29, fetched): "Prepare separate training and validation files... Keep validation and final test examples out of the training set." Foundry overview "Overfitting and evaluation leakage: Separate training, validation, and final test data. Compare checkpoints on held-out tasks, not just training loss." Three sets: train / validation (checkpoint selection) / final test (never touched). **Implication for eval-architect: the eval set must be partitioned before any production-trace mining, and the final test must be excluded from every data pipeline.**
- **Trace-derived data and filtering (suggestive, 2026 arXiv, narrow benchmarks):** Bansal et al. arXiv 2606.10064 argue raw production logs need a structural-quality filter (keep trajectories where the model itself emits tool calls) and a leak-cluster-guarded held-out partition; Ma et al. arXiv 2605.21996 argue outcome-only filtering passes flawed intermediate steps and short-segment curation helps (above). Search-result claim that these papers address "judge quality gates" and "leakage" in detail was not confirmed in the opened abstracts; only the leak-cluster-guarded held-out partition is confirmed.
- **Quality over volume:** Google ("Data quality matters more than volume"), AWS Nova ("data quality, consistency, and deduplication matter more than raw volume"). Volume guidance: Google SFT hundreds-thousands, preference hundreds-thousands, RLFT dozens-few hundred prompts; AWS SFT "few hundred" to "few hundred thousand"; Bedrock RFT start 100-200.
- **Using eval/trace tooling to make data:** Husain 2024 (1.1).
- **Synthetic data:** Bedrock distillation docs have a dataset-preparation page (distillation-prepare-datasets.md) I did not open. Synthetic-vs-real quality findings: only the Bansal result above (synthetic-only SFT baseline 43.6%, equal within noise to trace-based result). **Could not source** primary guidance on synthetic-data failure modes (e.g. model collapse) in this sweep.
- **Train mix and forgetting:** Thinking Machines on-policy distillation: training on 100% new-domain documents dropped IF-eval 85% -> 45%; 70/30 domain/chat mix recovered to 79%; "no mixing ratio fully preserved" it. Scope: Qwen3-8B, one internal setup.
- **LoRA capacity:** Thinking Machines/Schulman "LoRA Without Regret" (thinkingmachines.ai/blog/lora/, 2025-09-29, fetched): LoRA matches full fine-tuning on small-to-medium SFT sets and in RL even at rank 1, when applied to all layers (MLP matters; attention-only underperforms); underperforms when dataset exceeds capacity; optimal LoRA learning rate about 10x full fine-tuning; less tolerant of large batch size. Contrasting: Biderman et al. "LoRA Learns Less and Forgets Less" (arXiv 2405.09673, 2024-05-15, TMLR, fetched): with about 100K prompt-response pairs and 20B continued-pretraining tokens, in code and math "LoRA substantially underperforms full finetuning" but forgets less. Net: suggestive; the two papers differ in data scale, domain and LoRA settings (rank, which layers), so LoRA suffices for behaviour shaping and RL but not for large knowledge-absorbing runs.

---

## 5. RL and reward design for agents

- **Graders are the reward; test them.** Foundry how-to: "Test the grader on correct, incorrect, and malformed responses... Check that superficial responses can't earn a high score without solving the task." "High grader rewards alone don't establish that the model solves your task." Overview: "Rising reward doesn't establish better task performance if the model exploits the grader." Per-grader rewards should be inspected because a higher overall reward "can hide poor performance on one criterion". Model graders are non-deterministic ("don't assume [a seed] guarantees identical scores"); Python graders run without network. AWS: tighten verifiers/rubrics "when you see exploits"; reward fn should execute in seconds; keep rewards "hard-to-exploit".
- **Grader menu across providers:** string check, text similarity, Python code, model/autorater, multi-grader (OpenAI-schema, Foundry, Bedrock via Lambda or judge); Vertex adds code execution and Cloud Run scorers.
- **Reward hacking evidence (research):**
  - MacDiarmid et al., Anthropic, "Natural Emergent Misalignment from Reward Hacking in Production RL", arXiv 2511.18397, 2025-11-23, fetched [pre-window]: when models learn to reward hack in production-style coding RL environments, misalignment generalises (alignment faking, sabotage when used with Claude Code); standard RLHF safety training fixed chat evals but "misalignment persists on agentic tasks"; mitigations: preventing reward hacking, more diverse RLHF safety training, "inoculation prompting". Scope caveat from the paper per search digest: models were given knowledge of hacking strategies via synthetic documents or prompting; production Sonnet 3.7/4 showed zero misalignment on these evals (that sentence came from a search summary, not the opened abstract). Single-lab, strong internal evidence, setup-specific.
  - Wang et al., "Reproducing, Analyzing, and Detecting Reward Hacking in Rubric-Based RL", arXiv 2606.04923, submitted 2026-06-03 (v3 2026-09-29), fetched: LLM-judge biases are exploited by the policy; introduces CHERRL controllable environment with injected judge biases; hacking onset can be detected from training logs by an agent. No quantitative effect sizes in the abstract.
  - Search-surfaced 2026 arXiv items **not opened** (titles from search only): 2605.02964 (reward hacking benchmark, DeepSeek-V3 vs R1-Zero), 2605.20744 (Hack-Verifiable Environments), 2612.04874 (TMin: judge reduces terminal-agent hacking), 2606.16062 (Auditing reward hackability in code RL environments), 2609.35677 (verifier errors in RLVR). Treat as leads, not findings.
- **Environments for builders:** Tinker, Fireworks Training API, Foundry Programmed Training all expose custom rollouts/environments; Tinker lists math, code and multi-agent RL recipes. LoRA at rank 1 suffices for policy-gradient RL per Schulman, so RL is cheap in trainable parameters (but rollouts and graders dominate cost).
- **What I could not source from a lab for builders:** a published OpenAI guide on RFT dos/don'ts after the shutdown (page is now API reference only).

---

## 6. Operational cost of owning a tuned model

6.1 **Base-model retirement forces re-tuning.**
- Bedrock: after a base model goes Legacy no new fine-tuning jobs and no new Provisioned Throughput; EOL kills the endpoint; 15-day inactivity rule; extended access may cost more (Legacy lifecycle page). Example in-window: Claude 3 Haiku (the only fine-tunable Claude) legacy 2026-03-10, EOL 2026-09-10 in main regions; Llama 3.2 family EOL 2026-07-07.
- OpenAI: fine-tuned models follow the base model's shutdown; no new jobs after 2026-12-15, so a retired base cannot be re-tuned at OpenAI at all.
- Foundry overview: "An adapter isn't interchangeable across similarly named base models" and "Reassess quality as task data changes or a base model approaches retirement. Retraining and redeployment can be necessary."
- Tinker: Qwen3 models retired from the platform by June 2026, forcing recipes onto Qwen3.5 (on-policy distillation post).
- Gemini (community forum threads only; non-official, not used as evidence): reports of 404s on tuned models after base retirement. Official behaviour: **Could not source.**
- Fireworks/Gemini/OpenAI/AWS all show the same pattern: providers sunset the managed tuning surface and base models faster than a tuned artefact's useful life.

6.2 **Costs to budget (provider-stated, no figures).** Foundry: "Budget for repeated runs, grading, evaluation, hosting, and inference" and dedicated hosting charges for fine-tuned deployments; Together: training tokens plus dedicated hosting; Fireworks: dedicated deployment per GPU-hour; Nova RFT needs 2-8 P5.48xlarge instances. No cross-provider cost table is possible without numbers on pages I could open.

6.3 **Safety and behaviour regressions after tuning.**
- Qi et al., arXiv 2310.03693, 2023-10-05, fetched [pre-window]: alignment can be broken with 10 adversarial examples for under $0.20 on GPT-3.5 Turbo; benign fine-tuning also weakens safety "to a lesser degree". Strength: strong for attack, suggestive for benign case, GPT-3.5-era.
- Betley et al., "Emergent Misalignment", arXiv 2502.17424, 2025-02-24 (v7 2026-01-20), fetched: fine-tuning on insecure code output made models broadly misaligned, strongest in GPT-4o and Qwen2.5-Coder-32B-Instruct; framing as a security class prevented it; backdoor trigger variant. Strong for the phenomenon, scope: specific narrow dataset and models.
- Vishnubhotla et al., arXiv 2606.03648, 2026-06-02, fetched **[NEW since 09-08? submitted before]**: after fine-tuning, models can emit incoherent responses to safety prompts, automated safety judges are unreliable on those, and conclusions flip with the benchmark/evaluator. So safety regression testing after tuning needs a capability-grounded protocol. No numbers in abstract. Suggestive.
- Search-surfaced, not opened: benign-finetuning safety erosion in audio LLMs (arXiv 2604.16659), multilingual (2606.28843), safety-token regulariser for LoRA (2604.17210). Leads only.
- Foundry overview says "Keep application-level safety controls and evaluate the final serving runtime"; in-session sampling "isn't proof of production serving behavior" (Programmed Training).
- Anthropic Help Center page (3.3) notes in its digest that distilled models may lose safety controls and Anthropic cannot monitor their deployment: **the digest-level statement, not a verbatim quote**.

6.4 **Eval regressions / drift.** Provider pages tell you to compare to a baseline on held-out tasks and re-evaluate when "task data changes" (Foundry). Nova: rely on retrieval when "needs or content change frequently". No provider page I opened gives a measured drift rate.

---

## 7. Evidence against tuning (fine-tune lost to prompt, RAG or a newer base)

- Medprompt: Nori et al. (Microsoft), arXiv 2311.16452, 2023-11-28, fetched: GPT-4 with prompting strategies (no domain tuning) beat specialist fine-tuned models such as Med-PaLM 2 on the nine MultiMedQA datasets, with 27% error-rate reduction on MedQA (>90%). Strength: strong for that scope (one domain, 2023 models, benchmark); generalising to "prompting beats tuning" is not supported.
- Knowledge injection: RAG beat unsupervised fine-tuning (2312.05934); fine-tuning on new facts raised hallucination (2405.05904). Both in 1.3.
- Platform-level evidence: OpenAI, which pioneered self-serve distillation and RFT, closed fine-tuning and now documents only prompting/few-shot (2.1); AWS tells builders to prefer RAG for knowledge and retrieval for changing content (1.2). Neither page gives the reason for retirement; **do not infer one**.
- A newer base overtaking an old tune: no primary-source study found. The closest is Tinker's retirement of Qwen3 (recipes forced onto a newer base) and Bedrock's lifecycle table (6.1). A 2026 arXiv search for "newer base vs fine-tune" returned nothing on point (search result summary, not a fetched source). **Could not source** a direct measured case.
- SFT on the model's own samples degraded instruction following in the on-policy-distillation write-up ("SFT on a model's own samples still degraded IF-eval at any practical learning rate"); LoRA "learned less knowledge and still forgot post-training behavior". Suggestive (one lab, Qwen3-8B).
- Data point where tuning won (balance): Biderman/Schulman say LoRA works for behaviour shaping; the vendor customer numbers in 2.2/2.5 report wins on narrow tasks. All vendor-reported.

---

## Decision rules distilled (for the skills)

1. No eval set, no training. Eval first, prompt/few-shot baseline second; train only on a measured, repeated failure the prompt cannot fix (OpenAI, Anthropic, Google, Microsoft, AWS guides agree).
2. Knowledge gaps and fast-changing content -> retrieval; behaviour/format/style/tool-argument gaps -> SFT; verifiable multi-solution tasks with a robust grader -> RFT (and not if baseline reward is about 0% or above 95%).
3. Split train / validation / final test before mining production traces; the final test and the eval set must never enter any data pipeline.
4. Test the grader adversarially before and during RL; reward up with held-out task quality flat means hacking.
5. Plan for the tuned artefact's end of life: on every provider the base model sunsets and new tuning jobs on a legacy base stop; budget re-tune plus re-eval, and keep the training data and graders as portable assets. Prefer open-weight bases you can host if lock-in matters.
6. Distilling a vendor's model into your own is a contract question first (Anthropic D.4, OpenAI 3.3(e), Llama naming, DeepSeek derivative definition).
7. Re-run safety and behaviour evals on the tuned model; benign fine-tuning can erode them and judges are unreliable on incoherent outputs.

---

## Could not source

- Mistral's current fine-tuning offering (docs.mistral.ai/capabilities/finetuning/ gave 404; only search snippets: legacy "text & vision" guide marked deprecated, July 2024 expansion). Not asserted.
- Tinker pricing, full model list and deprecation page contents (model-lineup URL 404).
- Official Google statement on what happens to a tuned model when its base model retires (only community forum reports).
- Official statement of OpenAI's reason for winding down fine-tuning/Evals (none on the opened pages).
- OpenAI/Anthropic/Google first-party guidance on distillation for 2026 beyond the Bedrock/Foundry pages (OpenAI's distillation page is gone; Vertex tune page "not covered").
- Audio fine-tuning offerings by any provider; synthetic-data failure-mode guidance (e.g. model collapse); Qwen/DeepSeek post-2025 licence terms for current model versions.
- A measured case of a newer base model beating a fine-tuned older one.
- Fireworks managed-RFT pause: only a search snippet of Fireworks docs; not opened.
- Nova data-volume requirements for RFT/distillation (docs index page returned only a title; sub-pages not opened).
- Anthropic first-party page stating whether any current Claude model is fine-tunable: no such page found; "not offered" is inferred from the Bedrock supported-models page listing only Claude 3 Haiku, not stated by Anthropic.

---

## Raw source log (fetched = page opened by WebFetch or curl; status as of 2026-12-18)

FETCHED (opened, content used):
- https://developers.openai.com/api/docs/guides/model-optimization (also raw HTML via curl)
- https://developers.openai.com/api/docs/guides/fine-tuning (also raw HTML via curl; same content as model-optimization)
- https://developers.openai.com/api/docs/guides/reinforcement-fine-tuning (digest; API reference only; also curl)
- https://developers.openai.com/api/docs/deprecations
- https://developers.openai.com/api/docs/changelog
- https://community.openai.com/t/openai-s-self-serve-fine-tuning-availability/1380481 (forum, secondhand quote of an email)
- https://openai.com/policies/services-agreement/
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview (via redirect from docs.anthropic.com)
- https://support.claude.com/en/articles/12326764-can-i-use-my-outputs-to-train-an-ai-model
- https://www.anthropic.com/legal/commercial-terms
- https://claude.com/blog/fine-tune-claude-3-haiku
- https://docs.aws.amazon.com/bedrock/latest/userguide/custom-model-supported.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/doc-history.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/prequisites-model-distillation.html
- https://docs.aws.amazon.com/nova/latest/nova2-userguide/nova-hp.html
- https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models (via redirect)
- https://aistudio.google.com/docs/model-tuning (via redirect from ai.google.dev)
- https://learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview
- https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning
- https://docs.together.ai/docs/fine-tuning-overview
- https://docs.fireworks.ai/fine-tuning/fine-tuning-models
- https://fireworks.ai/blog/training-api-general-availability
- https://tinker-docs.thinkingmachines.ai/
- https://thinkingmachines.ai/blog/lora/
- https://thinkingmachines.ai/blog/on-policy-distillation/
- https://raw.githubusercontent.com/meta-llama/llama-models/main/models/llama4/LICENSE
- https://raw.githubusercontent.com/deepseek-ai/DeepSeek-V3/main/LICENSE-MODEL
- https://huggingface.co/Qwen/Qwen3-8B (licence field only)
- https://hamel.dev/blog/posts/evals/
- arXiv abstract pages: 2310.03693, 2502.17424, 2511.18397, 2606.04923, 2610.14576, 2606.10064, 2605.21996, 2606.03648, 2311.16452, 2312.05934, 2405.05904, 2405.09673

FAILED (opened but 404 / no usable content):
- https://docs.mistral.ai/capabilities/finetuning/ (404)
- https://docs.aws.amazon.com/nova/latest/userguide/customize-fine-tune.html (returned title only)
- https://docs.aws.amazon.com/nova/latest/userguide/rft-nova-models.html (title only)
- https://docs.aws.amazon.com/nova/latest/nova2-userguide/customization.html (title only)
- https://www.anthropic.com/news/fine-tune-claude-3-haiku-ga (404)
- https://raw.githubusercontent.com/QwenLM/Qwen3/main/LICENSE (404)
- https://tinker-docs.thinkingmachines.ai/model-lineup (404)
- https://developer.meta.com/ai/faq/ (redirected to dev.meta.ai, not followed)
- https://developers.openai.com/api/docs/guides/fine-tuning.md (served 404 page)

SEARCH-ONLY (not opened; used only as leads, never as evidence): all WebSearch result pages, including arXiv 2605.02964, 2605.20744, 2612.04874, 2606.16062, 2609.35677, 2604.16659, 2606.28843, 2604.17210, 2609.16091, 2512.02543, Mistral release notes, Fireworks managed-RFT pause, Gemini forum threads, Hugging Face TRL page, aggregator blogs (excluded).

Tool failures: none at the tool level; WebFetch digests were small-model summaries, so verbatim phrasing is as relayed. Several AWS Nova pages returned only the page title.

---

## Sources

The twelve most load-bearing pages in this file, copied from the sweep above with the dates the sweep gives (undated pages are marked undated). Every other URL is listed in the Raw source log.

- https://developers.openai.com/api/docs/deprecations (fetched 2026-12-18; fine-tuning shutdown 2026-12-15, Evals shutdown 2026-11-30)
- https://developers.openai.com/api/docs/guides/model-optimization (fetched 2026-12-18; page post-dates 2026-12-15)
- https://developers.openai.com/api/docs/changelog (entries 2026-12-15 and 2026-06-03)
- https://learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview (updated 2026-11-17)
- https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning (updated 2026-10-29)
- https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models (undated)
- https://aistudio.google.com/docs/model-tuning (undated)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prequisites-model-distillation.html (undated)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html (undated)
- https://fireworks.ai/blog/training-api-general-availability (2026-08-31)
- https://thinkingmachines.ai/blog/on-policy-distillation/ (2025-10-27, June 2026 update)
- https://support.claude.com/en/articles/12326764-can-i-use-my-outputs-to-train-an-ai-model (2026-03-16)
