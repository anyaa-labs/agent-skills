---
family: meta
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Llama (Meta)

**Status caveat, load-bearing for this whole profile:** Meta's current model line is **Muse**, not Llama, and since 2026-09-08 Meta has shipped **open-weight Muse models** — Muse Glimmer (2026-08-10, Apache 2.0, 30B) and **Muse Spark Open** (2026-10-15, 816B total / 42B active, "Muse Model License"). The Meta developer site now lives at `dev.meta.ai` (`developer.meta.com/ai/docs/overview/` and `developer.meta.com/ai/products/meta-model-api` both 301-redirect there), and its model list is Muse-only (Muse Wonder, Spark 1.1/1.2/1.3, Ember 1.0/1.1, Spark Open, Glimmer, Image, Video, Realtime Voice, Voice Transcribe, SAM 3.1) with only a link to "Llama Docs" and the Llama GitHub repo. **Meta still publishes no statement on whether Llama is maintained or superseded** — the `dev.meta.ai` page "makes no statement about Llama's maintenance status or deprecation" and announces no deprecations. Llama 4 remains the only *Llama* generation documented; treat any guidance that positions Llama as Meta's current flagship open-weight line as needing this caveat, and prefer evaluating Muse Spark Open / Glimmer when open weights from Meta are wanted. **Everything under the Llama headings below was carried forward from the 2026-09-08 pass and not re-verified on 2026-12-18**; the Muse section is new.

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - Muse Glimmer 30B release date of 2026-08-10 (the model card says "August 2026" only)
> - Muse Glimmer 24-32 GB deployment envelope and the MLX / ExecuTorch / Unsloth / logit-distillation details
> - developer.meta.com redirects (301) to dev.meta.ai
> - Muse Spark Open availability on SageMaker, Model Garden and Foundry

### Muse (current Meta line; added 2026-12-18)

- **Muse Spark Open** — released **2026-10-15**. Hugging Face repo `meta-models/Muse-Spark-Open-816B-A42B`. 816B total / 42B active, **1M-token context**, input text + image + video + audio, output text (model card). Reasoning effort is `low` / `medium` / `high` / `xhigh`, **default `xhigh`**, passed as the `reasoning_effort` request parameter or via `chat_template_kwargs`; other values return an error — a cost/latency default to override deliberately. Tool use is mentioned on the card but **no tool-call format, chat template details, or `--tool-call-parser` / `--reasoning-parser` flags are documented**; the card shows only bare `vllm serve` and `sglang.launch_server` commands. Weights in BF16 and NVFP4 (NVFP4 needs at least ~700 GB VRAM, BF16 about 2 TB; also demonstrated on two Apple M5 Ultra Mac Studios via MLX). Supported frameworks: SGLang, vLLM, TensorRT-LLM, Transformers, MLX, llama.cpp, Unsloth. Distributed through Hugging Face, Amazon SageMaker AI, Google Cloud Model Garden, Microsoft Foundry Models, and hosts including Baseten, Fireworks AI, Groq, Modal, Nebius, OpenRouter, Together AI. Meta says extra safety post-training was applied for open-weight release. Knowledge cutoff not stated. Cost tier: $$ (self-host $$$ in hardware).
- **License: Muse Model License (version dated 2026-10-15) — not Apache-2.0 and not the Llama 4 Community License.** Permits use, modification, fine-tuning, distillation, merging, redistribution, and sale; requires prominently displaying **"Built with Muse Spark Open"**; "Derivatives" includes models trained, fine-tuned, distilled or improved from the weights *or their outputs*; if you offer model access to third parties as a service and aggregate gross revenue exceeds **$20M USD in any consecutive 12 months** you must notify Meta and sign a separate agreement (internal use, research, and features embedded in your own product are excluded). **No MAU threshold** is listed. Meta claims no ownership of outputs; Exhibit A is an acceptable-use list; use by anyone under 18 is not intended. Clear this in procurement independently of infrastructure.
- **Muse Glimmer** (`meta-models/Muse-Glimmer-30B`) — released **2026-08-10**; 30B parameters, **Apache 2.0**, text + image input (interleaved), 100+ languages, function calling "with precise schemas" and trained to diagnose and retry failed tool calls; designed for on-device use in a 24–32 GB envelope (quantized language model under 20 GB, ~55 GB at full precision). Pre-trained by logit distillation on Muse Spark outputs. Context window not stated. Served by llama.cpp, MLX, ExecuTorch (integrations "in the coming days" at release), Ollama, LM Studio, Unsloth, vLLM, SGLang; hosted by Together AI, Fireworks AI, OpenRouter. Cost tier: $.
- **Hosted Muse models via the Meta Model API** (OpenAI-SDK-compatible; "point your existing OpenAI SDK code at it"): `muse-wonder-1.0` ($4 / $0.20 cached / $20 per 1M tokens), `muse-spark-1.3`, `-1.2`, `-1.1` ($1.25 / $0.15 / $4.25; marked \"not used to improve our products\"), `muse-ember-1.1` ($0.07 / $0.002 / $0.35), `muse-ember-1.0` (tiered by context), `muse-wonder-full-1.0` (Muse Code subscription only); all text models list a 1M context window. Also `muse-image-2.0`, `muse-image-1.0`, `muse-video-2.0`, `muse-realtime-voice-1.0`, `muse-voice-transcribe-1.0`, `sam-3-1`. The page documents only web-search grounding as a tool ("add a single tool to your request"), says Muse Wonder "calls tools in parallel," and states **nothing** on structured output, reasoning controls, endpoints, retention periods, residency, rate limits, or GA/preview status, and lists no deprecations. **Muse Spark 1.x and Wonder are proprietary hosted models (not open weights)** — the Open and Glimmer releases are the open-weight ones.
- **Not verified:** tool-call wire format and structured-output mode for Muse Spark Open; any residency statement for the Meta Model API; whether hosted Muse model IDs are pinned snapshots.

### Current models (Llama generation; not re-verified 2026-12-18)

- **Llama 4 Scout** — 17B active / 109B total across 16 experts. Context up to **10M tokens**. Runs on a single H100.
- **Llama 4 Maverick** — 400B total across experts, natively multimodal, **1M token context**. Requires a distributed setup. (The active-parameter count rendered ambiguously on the fetched page — do not quote a number for it.)
- Knowledge cutoff: **August 2024**.
- **Llama Guard 4** — current safety/protection model with Llama 4 support.
- Llama 3.3 and earlier are documented as prior generations, not formally retired (see Retired below).

### API surface

- Usually self-hosted or provider-hosted through an OpenAI-compatible surface; actual tool support depends entirely on the serving stack, since Meta itself documents none (see Deployment & residency).

### Reasoning state

- No persistent or hidden reasoning state is documented. External state management is required for complex agents — do not assume anything survives across turns beyond what you explicitly pass back.

### Tool semantics

- **Tool calling is a prompt-format convention, not an API contract — the single most important architectural fact about Llama in an agent system.** Meta documents two output formats the model emits: Python-style (`[func_name(param="value")]`) and JSON-style (`{name, parameters}`). There is no vendor-side JSON-schema enforcement; the harness must parse these itself and own recovery from malformed output.
- Prompt format uses structured control tokens: `<|begin_of_text|>`, `<|header_start|>`, `<|eot|>`. Four roles: system, user, assistant, and tool (tool outputs carry the role name `ipython`).
- External grammar constraints remain important for reliable JSON in production: llama.cpp grammars, vLLM guided decoding, Outlines, or equivalent — Meta provides none of this itself.

### Modality support

- Llama 4 Scout and Maverick are natively multimodal: text plus **up to 5 images**. **Image understanding is English-only even though text spans 12 languages.** Images are tiled to 336×336 with dynamic patch tokens and tile separator tokens, so larger images cost more prompt tokens than a flat per-image estimate would suggest.

### Context behavior

- Advertised context is very large (10M for Scout, 1M for Maverick) but effective reasoning range at that length is not vendor-characterized. Validate context selection and long-context performance on the deployed stack rather than trusting the advertised number.

### Structured output path

- **Not publicly documented by Meta as of 2026-09-08 for Llama, and not documented on any page opened 2026-12-18 for Muse** (the Meta Model API page does not mention structured output). Use external grammar constraints (llama.cpp grammars, vLLM guided decoding, Outlines, or equivalent) — there is no vendor-native structured-output mode to fall back on.

### Deployment & residency

- Distribution: direct download from Meta, Hugging Face, Kaggle, plus cloud and edge partners. Docs cover private cloud, production pipelines, autoscaling, and accelerator management at a conceptual level.
- **Meta documents no serving-stack flags at all — no vLLM/SGLang `--tool-call-parser` or `--reasoning-parser` guidance, not even for the previous generation.** This is a harder gap than the Chinese open-weight families in this pass, where at least the prior generation's flags are documented. Self-hosters must source parser configuration entirely from the serving framework's own docs, not from Meta.
- Residency: not vendor-stated for Llama or Muse as of 2026-12-18. No hosting-location, data-processing, or retention claim was found for self-hosted, partner-hosted, or Meta Model API deployments beyond a "not used to improve our products" note on Muse Spark 1.x. Muse Spark Open's availability on SageMaker AI, Google Cloud Model Garden and Foundry Models means regional processing is whatever those clouds provide, not Meta.
- **Licenses differ by line: Llama 4 Community License (below), Muse Model License for Muse Spark Open (see the Muse section), Apache 2.0 for Muse Glimmer.**
- **Llama license — Llama 4 Community License — not Apache-2.0, not MIT.** This is a real procurement constraint, not boilerplate: a commercial license must be requested from Meta above **700 million monthly active users**; "Built with Llama" must be prominently displayed; derivative model names must **begin with "Llama"**; the copyright notice must be retained; Meta's Acceptable Use Policy is incorporated by reference. A residency-driven self-host decision still has to clear this license, independent of infrastructure.

### Version-specific notes

- **Muse Spark Open / Muse Glimmer**: see the Muse section above. Match API IDs `muse-*` and Hugging Face repos `meta-models/*` to this profile (the routing table in `model-profiles.md` currently covers only `llama-*`, `llama-4*` and `meta-llama/*`).
- **Llama 4 Scout / Maverick**: Multimodal open-weight models with very large advertised context. Use context-selection validation and external output constraints before production agent use. Cost tier: $/$$ depending on host.
- **Llama 3.3 70B / 3.1 405B**: Viable open-weight options for controlled workers, presented as prior generations rather than formally retired. Cost tier: $/$$.
- **Small Llama variants**: Restrict to short, bounded, validated tasks. Cost tier: $.

### Known production failure modes

- Path forgetting, malformed JSON from the unenforced tool-call format, chat-template mismatch, cascading self-correction, and hallucinated placeholders.
- Small models loop on describing their own capabilities instead of acting.
- A self-hosted deployment silently produces malformed tool calls because no vendor-documented parser flags exist to configure against — the gap is discovered in production, not from a doc page.

### Harness requirements

- Validate the exact serving stack with tool-call fixtures covering both the Python-style and JSON-style output formats Meta documents — do not assume the serving framework picked the right one by default.
- Keep system prompts and tool sets small for smaller models.
- Detect cascading errors and stop rather than relying on self-correction, since there is no vendor-native structured-output or schema-enforcement path to fall back on.
- Confirm the Llama 4 Community License's MAU threshold and naming/attribution requirements are compatible with the deployment before shipping.

### Retired / migration targets

**Meta publishes no deprecation/retirement table with dates and replacements for Llama model IDs — not publicly documented as of 2026-09-08.** Llama 3.x is presented as a prior generation, not formally retired; there is no vendor-stated end-of-life date to plan a migration around. Treat any claim of a specific Llama retirement date as unsourced until Meta publishes one.

### Re-evaluate when

- Changing serving framework, tokenizer, chat template, parser, quantization, or context length.
- Meta publishes any statement on Llama's maintenance status relative to the Muse line, or a deprecation table appears.
- Adopting Muse Spark Open or Glimmer (new license terms, `xhigh` default effort, undocumented tool-call parser), or a Muse model ID on the Meta Model API changes or is deprecated.
- Monthly active users approach the 700M Llama 4 Community License threshold.

### Primary sources

- [Meta AI developer docs (now dev.meta.ai)](https://dev.meta.ai/)
- [Meta Model API](https://dev.meta.ai/products/meta-model-api/)
- [Introducing Muse Spark Open](https://research.meta.ai/blog/muse-spark-open)
- [Muse Spark Open model card](https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B)
- [Introducing Muse Glimmer](https://research.meta.ai/blog/introducing-muse-glimmer-open-agentic-model)
- [Meta AI developer docs overview (old URL, redirects)](https://developer.meta.com/ai/docs/overview/)
- [Meta AI docs index](https://developer.meta.com/ai/docs/)
- [Model cards and prompt formats](https://developer.meta.com/ai/docs/model-cards-and-prompt-formats/)
- [Llama 4 model card and prompt format](https://developer.meta.com/ai/docs/model-cards-and-prompt-formats/llama4/)
- [Llama 4 license](https://developer.meta.com/ai/llama4/license/)
- [Introducing Muse Spark 1.3](https://research.meta.ai/blog/introducing-muse-spark-1-3)

### Sourcing gap carried forward

2026-12-18 pass: the Llama 4 model cards, prompt-format pages and license page were **not re-opened**; Llama facts are as of 2026-09-08. Meta still states nothing about Llama maintenance, serving-stack flags for any generation, a Llama deprecation table, or residency. For Muse Spark Open, the model card gives no tool-call format, chat template, parser flags or knowledge cutoff; for the Meta Model API, no endpoints, structured-output, reasoning, retention, residency or rate-limit details. The `dev.meta.ai` "Latest updates" entries are undated, so Muse release dates come from the research blog posts and model card.
