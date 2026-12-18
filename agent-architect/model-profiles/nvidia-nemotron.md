---
family: nvidia-nemotron
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Nemotron (Nvidia)

**Detection note.** The same model carries three different ID strings depending on how it is reached: a HuggingFace repo (`nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8`), a hosted NIM catalog ID (`nemotron-3-super-120b-a12b`, or the API string `nvidia/nemotron-3-super`), or a NIM container tag (`nvcr.io/nim/nvidia/nemotron-3-ultra-550b-a55b:2.0.5-variant`). Grep for `nemotron`, `integrate.api.nvidia.com`, and `nvcr.io/nim`.

### API surface

- **A NIM container exposes an unusually broad set of endpoints:** OpenAI-compatible `/v1/chat/completions`, `/v1/completions`, **and `/v1/responses`**, plus **Anthropic-compatible `/v1/messages` and `/v1/messages/count_tokens`**. The Anthropic surface supports `tool_use`/`tool_result` blocks, a top-level `system` field, `thinking` content blocks, and SSE streaming with `message_start` / `content_block_delta` / `message_delta` / `message_stop`.
- **A harness written against either the OpenAI or the Anthropic wire format can target Nemotron without an adapter.** That is rare, and it makes Nemotron a realistic in-boundary substitute when a residency or cost constraint forces a model off a hosted frontier provider — the client code can often stay as-is.
- Also documented: `/tokenize`, `/detokenize`, `POST /inference/v1/generate` (disaggregated serving, vLLM 0.11.1+), `POST /generative_scoring` (vLLM 0.20.0+), and health/metrics/version/manifest/license endpoints.
- Hosted catalog base URL: `https://integrate.api.nvidia.com/v1`.
- **Not every NIM serves chat.** The `nemotron-3.5-decision-8b` NIM container (NIM 2.1.7 release notes) serves `/v1/decisions` and `/v1/systemone` only — **Chat Completions, Completions and the Responses API are not supported**. A harness that treats every `nemotron-*` ID as a chat model will fail on it (see Version-specific notes). NIM 2.1.7 moved the vLLM backend to 0.33.0 and SGLang to 0.5.23.
- NVIDIA's own open-scaffolding guidance points at OpenCode, OpenClaw, and Kilo Code CLI (via OpenRouter `nvidia/nemotron-3-super-120b-a12b:free`) and OpenHands CLI against `build.nvidia.com` — i.e. NVIDIA expects Nemotron to be driven by an existing agent harness rather than a bespoke one.

### Reasoning state

- **An explicit request-level toggle, not a separate checkpoint:** `"chat_template_kwargs": {"enable_thinking": true|false}`.
- **The server must be started with `--reasoning-parser nemotron_v3`.** Super's advanced deployment guide additionally documents a `super_v3` parser loaded via `--reasoning-parser-plugin super_v3_reasoning_parser.py --reasoning-parser super_v3`.
- Budget controls appear under three names depending on the model and surface: `thinking_token_budget`, `reasoning_budget` (Nano Omni: 16384 with `grace_period` 1024), and `low_effort: True` on Super.
- **Silent-failure mode worth naming: Nano Omni's card notes that reasoning traces land in the `content` field by default unless the reasoning parser strips them.** A self-hosted deployment that forgets `--reasoning-parser` will leak thinking into user-visible output with no error.
- Nemotron 3.5 Super VL adds a `medium_effort: True` option (fewer tokens, possibly lower accuracy) next to `enable_thinking`; Lightning NVFP4 recommends `force_nonempty_content: True` in `chat_template_kwargs` for coding agents. **The reasoning-parser name differs by backend:** `nemotron_v3` (vLLM), `nemotron_3` (SGLang), `nemotron-v3` (TRT-LLM).
- **Gap:** whether reasoning must be replayed across turns is **not publicly documented as of 2026-12-18** (not re-found on the 3.5 cards).

### Tool semantics

- Standard OpenAI function-calling schema; `tool_choice` supports `none` / `auto` / named.
- **The self-hosting requirement is the finding: `--enable-auto-tool-choice --tool-call-parser qwen3_coder`. Nemotron 3 borrows the Qwen3-Coder tool parser** — there is no `nemotron` tool parser. An operator who reasons from the family name will not find one, and tool calls will not parse. This is the most likely single cause of a "Nemotron can't call tools" incident.
- **Nano Omni and Nemotron 3.5 Super VL additionally require `trust_remote_code=True`** (the Super VL vLLM, SGLang and Transformers recipes all set it) — a security-relevant flag that belongs in the deployment review, not just the runbook.
- MTP (multi-token prediction) is claimed to give a 2–3× speedup on structured generation, including tool calls.
- **Gaps:** parallel tool-call support, tool-call ID semantics, and **MCP support** are **not publicly documented as of 2026-09-08**. Do not assume Nemotron speaks MCP natively; the scaffolding page routes MCP through the surrounding agent harness instead.

### Modality support

- **Ultra, Super, Nano and 3.5 Lightning are text in / text out only.**
- **`Nemotron-3-Nano-Omni-30B-A3B-Reasoning` takes video, audio, image and text in, and emits text only.**
- **`Nemotron-3.5-Super-VL-120B-A12B` takes text, images (RGB JPEG/PNG) and video (MP4, up to 2 minutes), and emits text only** — **one image and one video per request** (`--limit-mm-per-prompt '{"video": 1, "image": 1}'`), video defaults to 2 FPS / 256 frames (1 FPS / 128 frames for 1080p). Recommended sampling is temperature 1.0 / top_p 0.95 for text and 0.6 / 0.95 for vision. Together with Nano Omni these are the two multimodal chat models in the line.
- Speech, OCR, document parsing and vision embedding/reranking are **separate catalog models**, not modes of the chat models: `nemotron-asr-streaming`, `nemotron-transcribe` (offline multilingual transcription and speech translation), `nemotron-3.5-embed-1b`/`-8b`, `nemotron-3.5-rerank-1b`/`-8b`, `nemotron-3.5-parse`, `nemotron-voicechat`, `nemotron-ocr-v1`/`v2`, `nemotron-parse`, `nemotron-page-elements-v3`, `nemotron-table-structure-v1`, `nemotron-graphic-elements-v1`, `llama-nemotron-embed-vl-1b-v2`, `llama-nemotron-rerank-vl-1b-v2`. Safety models (`nemotron-3.5-content-safety`, `llama-3_1-nemotron-safety-guard-8b-v3`, `llama-3_1-nemoguard-8b-content-safety`, `llama-3_1-nemoguard-8b-topic-control`) are likewise separate components. A multimodal Nemotron system is a **pipeline of models**, and each hop is its own latency, cost, and failure surface.

### Context behavior

- **The 1M figure is family marketing; 256K is the per-model runtime default.** The Super build page states 1,048,576 tokens and `developer.nvidia.com` markets 1M for the family, but the Ultra NIM day-0 guide says **natively 262,144 tokens (256K), extensible to 1M only via `VLLM_ALLOW_LONG_MAX_MODEL_LEN=1` plus an explicit `--max-model-len`**. The Nano card says 1M max with a **256K default in the HF config**; the Nano Omni card says 256K max. **Check the specific repo's config before designing against 1M.** The 3.5 cards (Super VL, Lightning) state validated windows of up to 1M tokens on specific hardware recipes (DGX Spark, H100, GB200), with smaller windows in local runs (Lightning's llama.cpp example uses 40K); the Decision 8B reads up to 131,072 tokens and **rejects longer inputs rather than truncating**.
- Long context comes from a **Mamba-2 hybrid backbone** with linear-time processing. **Serving caveat with teeth: the Super advanced deployment guide states that the Mamba-2 SSM state cache requires float32 for all checkpoint precisions** — but NVIDIA's own NIM day-0 Ultra guide documents `--mamba-ssm-cache-dtype float16 --enable-mamba-cache-stochastic-rounding` specifically for NVFP4 checkpoints, and the Super guide's own throughput-optimized TensorRT-LLM Config B (also NVFP4) sets the same float16 dtype. Both are NVIDIA-owned pages; see the sourcing gap below before picking a dtype for an NVFP4 deployment.
- `--kv-cache-dtype fp8` is a documented serving flag. **No prompt-caching product feature is documented** — cost control is a serving-configuration problem, not an API feature.
- **NVIDIA names two agent failure modes itself** on the scaffolding page: **"goal drift"** (the agent loses alignment as context accumulates) and **"tool-call failures"** (malformed or hallucinated function calls breaking execution loops) — and positions the long window as the mitigation. Note that a long window is a mitigation for context *exhaustion*, not for goal drift; treat NVIDIA's framing as a vendor claim and keep the usual initializer/handoff discipline.
- No family-wide max-output ceiling is documented: **Nano Omni gives 20,480 tokens in thinking mode and 1,024 in instruct mode**; Super examples use `max_tokens=16000`; Super VL examples use `max_tokens=16384` and warn that **reasoning and the final answer share that budget** — check `finish_reason == "length"`.

### Structured output path

- Two paths, with a stated NVIDIA preference. `response_format={"type":"json_object"}` works but, in NVIDIA's words, "permits the model to produce any valid JSON, including empty objects."
- **NVIDIA recommends `guided_json` inside the `nvext` extension via `extra_body`, backed by `xgrammar` (falling back to `outlines`).** Also available: `guided_regex`, `guided_grammar` (EBNF), and `guided_choice`.
- **This is genuine grammar-level constraint, not JSON mode**, and it is a real reason to choose Nemotron when output shape must be guaranteed on infrastructure you control. It is also a portability hazard in the other direction: `nvext`/`guided_*` is NVIDIA-specific, so a harness that depends on it cannot move to a provider without an equivalent.

### Deployment & residency

- **Both hosted and open weights.** Hosted: NIM microservices, `build.nvidia.com`, and OpenRouter. Weights: the `nvidia` HuggingFace org, runnable on **vLLM (0.17.1 cited), SGLang, TensorRT-LLM (1.3.0rc5), Ollama, and llama.cpp**.
- **On-prem is fully supported — that is the point of NIM**, which makes Nemotron one of the stronger candidates for a residency- or sovereignty-constrained deployment that still needs a large model and a documented grammar path.
- **Licensing is inconsistent across the family and must be checked per repo.** Super and Nano cards say **NVIDIA Nemotron Open Model License**; Nano Omni says **NVIDIA Open Model Agreement**; 3.5 Lightning NVFP4, 3.5 Super VL and 3.5 Decision 8B say **OpenMDW-1.1** (Decision's base model is under the Nemotron Open Model License, its Ministral 3 base under Apache 2.0). Do not assume one license covers the family, and do not assume any of them is OSI-approved without reading it.
- Weights ship in multiple precisions (`BF16`, `FP8`, `NVFP4`, `GGUF`) as separate repos — the precision is part of the model identity, not a runtime flag.
- **Data residency for the hosted `integrate.api.nvidia.com` endpoint is not publicly documented as of 2026-09-08.** Self-hosted NIM residency is whatever your own infrastructure is, which is the posture to rely on if residency matters.

### Known production failure modes

- **Tool calls silently failing to parse** because the server was started without `--tool-call-parser qwen3_coder` — or because an operator looked for a `nemotron` parser that does not exist.
- **Reasoning traces leaking into `content`** because `--reasoning-parser nemotron_v3` was not set. No error; just thinking in the user-facing output.
- **A 1M context assumed from the marketing page** when the deployed model natively serves 256K and needs `VLLM_ALLOW_LONG_MAX_MODEL_LEN=1` plus an explicit `--max-model-len` to go further.
- **The Mamba-2 SSM cache set to float16 on a non-NVFP4 checkpoint**, or set to float16 without the required stochastic rounding — the Super guide's general guidance and its latency-optimized Config A require float32 for all checkpoint precisions; float16 is only documented for NVFP4 (NIM day-0 Ultra guide, and the Super guide's own throughput-optimized Config B), and there with `--enable-mamba-cache-stochastic-rounding` attached.
- **`trust_remote_code=True` enabled for Nano Omni without a security review** of the custom chat template it loads.
- **A license assumption applied family-wide** across three different license names.
- **A harness locked to `nvext`/`guided_json`** with no fallback, blocking any move to a provider without an equivalent grammar path.
- **MCP assumed native.** It is not documented; MCP must come from the surrounding harness.
- **A multimodal pipeline assumed to be one model.** ASR, OCR, parsing, and embedding are separate catalog models, each with its own latency and failure mode.
- **Goal drift on long agent loops**, which NVIDIA names explicitly and which a large context window does not by itself fix.
- **Reasoning state dropped or replayed on a guess**, since the requirement is undocumented.
- **A `nemotron-*` ID routed to Chat Completions that is not a chat model:** `nemotron-3.5-decision-8b` (decisions only), the embed/rerank/parse/transcribe models.
- **Reading the Decision 8B's scores as calibrated probabilities.** The card says confidence values are not calibrated probabilities of correctness; benchmark numbers come from the NVFP4 checkpoint in throughput mode, not BF16; it does not replace safety/guardrail models.
- **A deployment pinned to `nemotron-3-nano` or `llama-3.3-nemotron-super-49b-v1.5` NIMs** past their January 2027 end of support (see Retired).
- **The wrong reasoning-parser spelling for the backend** (`nemotron_v3` vs `nemotron_3` vs `nemotron-v3`) or a missing `--mamba-ssm-cache-dtype`/stochastic-rounding setting copied from a different checkpoint's recipe.

### Harness requirements

- Start every self-hosted deployment with **`--enable-auto-tool-choice --tool-call-parser qwen3_coder`** and **`--reasoning-parser nemotron_v3`** (or the `super_v3` plugin where documented), and verify both with a smoke test that exercises a tool call and a thinking turn.
- Keep the **Mamba-2 SSM state cache in float32** for BF16/FP8 checkpoints, per the Super guide's general guidance and its latency-optimized Config A. For **NVFP4 checkpoints**, NVIDIA's NIM day-0 Ultra guide and the Super guide's own throughput-optimized Config B instead document `--mamba-ssm-cache-dtype float16 --enable-mamba-cache-stochastic-rounding` — the two NVIDIA pages disagree even within NVFP4 depending on which config you deploy, so verify against the specific profile/config table rather than assuming float32 unconditionally.
- Read the deployed repo's config for the real `max_position_embeddings`; do not design against the family's 1M marketing figure without setting the flags that enable it.
- Treat `trust_remote_code=True` (Nano Omni) as a reviewed security decision.
- Prefer **`guided_json` / `guided_grammar`** over JSON mode when output shape matters, and keep a schema-validation fallback so the harness is not permanently bound to `nvext`.
- Check the license on the specific repo before shipping.
- Supply MCP, approval gates, and trace from the surrounding harness — NVIDIA documents none of them at the model layer.
- If residency matters, self-host; NVIDIA publishes no residency posture for its hosted endpoint.

### Retired / migration targets

- **NVIDIA's AI Enterprise EOL notices page (last updated 2026-12-02) now lists Nemotron NIMs:** **Nemotron 3 Nano NIM — Deprecated, end of support January 2027 (PB6), replacement Nemotron 3.5 Lightning or the model-free NIM for LLMs**, and **Llama-3.3-Nemotron-Super-49B-v1.5 NIM — Deprecated, January 2027 (PB6)**, replacement the model-free NIM for LLMs with a supported source/profile or another model-specific NIM. Also deprecated January 2027: Llama-3.1-8B-Instruct, Llama-3.3-70B-Instruct and E5 Embedding v5 NIMs. Customers on PB6 should validate quality, performance and GPU sizing before cutover. Weights on Hugging Face are unaffected by a NIM deprecation.
- **Conflict between NVIDIA pages:** the NIM 2.1.7 release notes say NVIDIA plans to deprecate **12 Certified NIMs on 2026-12-27 with end of support 2027-01-17**, while the EOL notices page lists six NIMs with "January 2027" and does not mention 12 or a 2026-12-27 date. Treat both as pointing at the same January 2027 window and check the specific NIM before assuming a date.
- **No deprecation notice was found for the Nemotron 3 Super or Ultra LLM IDs, or for the HF repos, as of 2026-12-18.**
- Earlier adjacent notice: **NVIDIA NIM Llama-3.1-70b-instruct → NVIDIA NIM Llama-3.3-70b-instruct, EOL July 2026, final supported version 1.10.**
- Retriever/reranker rebrands (`llama-3.2-nemoretriever-300m-embed-v2` → `llama-nemotron-embed-300m-v2` and similar) appear only in third-party snippets with **no fetchable first-party page — recorded as unverified, not as fact.**
- **The practical migration risk is NIM-container churn rather than weights churn:** NIM containers are being deprecated on a roughly annual cadence while the HF repos stay up. A system pinned to a specific repo and precision still has no per-repo deprecation signal; track the HuggingFace org, the NIM catalog and the EOL notices page directly.

### Version-specific notes

- **Ultra** — `nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16` / `-NVFP4` / `-Base-BF16` / `-GenRM`; catalog `nemotron-3-ultra-550b-a55b`. Natively 256K, 1M behind an explicit flag. The largest model in the line. Cost tier: $$$ (or self-hosted compute).
- **Super** — `nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-BF16` / `-NVFP4` / `-FP8` / `-Base-BF16`; catalog `nemotron-3-super-120b-a12b`, API string `nvidia/nemotron-3-super`. Supports `low_effort: True` and the `super_v3` reasoning-parser plugin. The line NVIDIA's own scaffolding docs are written against. Cost tier: $$.
- **Nano** — `nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-*` and `-4B-*` (including GGUF for llama.cpp). 1M max, 256K default in config. **The Nano NIM is deprecated (January 2027) in favor of 3.5 Lightning.** Cost tier: $.
- **Nano Omni** — `nvidia/Nemotron-3-Nano-Omni-30B-A3B-Reasoning-BF16` / `-FP8` / `-NVFP4`; catalog `nemotron-3-nano-omni-30b-a3b-reasoning`. Video/audio/image/text in, text out. 256K max; 20,480 output tokens thinking / 1,024 instruct; `reasoning_budget` 16384 with `grace_period` 1024. Requires `trust_remote_code=True`. Cost tier: $$.
- **3.5 Lightning** — `nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4` / `-DSpark` / `-DFlash` / `-BF16` / `-Base-BF16`; catalog `nemotron-3.5-lightning-30b-a3b`. Licensed **OpenMDW-1.1**, unlike the Super/Nano siblings. NVFP4 card: `--tool-call-parser qwen3_coder`, `nemotron_v3` reasoning parser (vLLM), validated up to 1M context; the H100 vLLM, SGLang and TRT-LLM recipes set the Mamba SSM cache to **float16** (interactive recipe with stochastic rounding), and the DGX Spark recipe sets no such flag — consistent with the NVFP4 float16 guidance below, not with a blanket float32 rule. Cost tier: $.
- **3.5 Super VL** — `nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16` / `-NVFP4` / `-Base-BF16`; catalog `nemotron-3.5-super-vl-120b-a12b` (listed as early access on `build.nvidia.com`). 120B total / 12B active (the BF16 HF page says 124B, likely counting the C-RADIO vision encoder — the sources do not say). Released 2026-10-15 per the model card. Text/image/video in, text out; up to 1M context; MTP speculative decoding; **OpenMDW-1.1**; requires `trust_remote_code=True`; BF16 needs 4x H100 or 2x GB200. Flags: `--enable-auto-tool-choice --tool-call-parser qwen3_coder --reasoning-parser nemotron_v3` (vLLM v0.32.0 or the card's pinned nightly; SGLang image `lmsysorg/sglang:nemotron3-5-super`). The card's MTP draft-token count is inconsistent (3 in the quick start, 5 in the recipes). Cost tier: $$.
- **3.5 Decision 8B** — `nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16`; catalog `nemotron-3.5-decision-8b`. **Not a chat model:** a text-only, 8.49B bidirectional-attention decision model (Ministral 3 dense base) that takes a `state` plus named `questions` (`choice`, `noul` boolean probability, `score` expected level) and returns JSON — no generated text, no streaming. Up to 256 options per question and 512 questions per request; 131,072-token input limit. Served via `/v1/systemone` (Transformers 5.23.0+, vLLM) and SGLang `/v1/systemone` + `/v1/decisions`. Use it for routing, tool selection, escalation and triage inside an agent. OpenMDW-1.1. Cost tier: $.
- **3.5 Bolt E4B** — catalog `nemotron-3.5-bolt-e4b`, described on `build.nvidia.com` as a compact text model for reasoning, tool calling and agentic chat; its model card was not opened this pass. Cost tier: $.
- **Nemotron 4** — an NVIDIA developer-forum announcement says **Nemotron 4 Super** ("built for long-running coding and knowledge-work agents") is **expected in early 2027**; no parameter count, context, license or availability was stated. Do not assume any Nemotron 4 contract.
- **Reward and teacher models** — `nvidia/Qwen3-Nemotron-235B-A22B-GenRM`, `-GenRM-2603`, and five `nvidia/NVIDIA-Nemotron-Labs-Teacher-*` repos. Evaluation and distillation components, not serving models.

### Re-evaluate when

- Changing the serving stack or its version (vLLM, SGLang, TensorRT-LLM, Ollama, llama.cpp) — parser flags and cache-dtype requirements are version-coupled.
- A NIM on the January 2027 deprecation list (Nemotron 3 Nano, Llama-3.3-Nemotron-Super-49B-v1.5) is still in use.
- Nemotron 4 Super ships (announced for early 2027) or Nemotron 3.5 Super VL leaves early access.
- Adding the Decision 8B, which has a different endpoint contract from every other Nemotron LLM.
- Moving between the hosted catalog, a NIM container, and raw weights, since the model ID and the residency posture change with it.
- Enabling thinking, changing a reasoning budget, or switching to the `super_v3` parser plugin.
- Adopting `guided_json` / `guided_grammar`, which binds the harness to an NVIDIA-specific extension.
- Adding Nano Omni or any of the separate ASR/OCR/parse/embed models — each is a new modality hop to audit.
- Extending context past the per-model native 256K.
- Any change to the license on a repo in use, given three different licenses across the family.
- NVIDIA publishing a per-repo deprecation policy for the Nemotron LLM weights, which currently does not exist (only NIM-container deprecations are published).

### Primary sources

- [NVIDIA Nemotron](https://developer.nvidia.com/nemotron)
- [NVIDIA API catalog — models](https://build.nvidia.com/models)
- [Nemotron 3 Super 120B](https://build.nvidia.com/nvidia/nemotron-3-super-120b-a12b)
- [Nemotron v3 collection](https://huggingface.co/collections/nvidia/nvidia-nemotron-v3)
- [Nemotron 3 Super 120B FP8 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8)
- [Nemotron 3 Nano 30B BF16 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16)
- [Nemotron 3 Nano Omni model card](https://huggingface.co/nvidia/Nemotron-3-Nano-Omni-30B-A3B-Reasoning-BF16)
- [Nemotron 3.5 Lightning NVFP4 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4)
- [NIM day-0 guide: Nemotron 3 Ultra](https://docs.nvidia.com/nim/large-language-models/2.0.6/day-0/get-started-nemotron-3-ultra.html)
- [NIM LLM API reference](https://docs.nvidia.com/nim/large-language-models/latest/reference/api-reference.html)
- [NIM structured generation](https://docs.nvidia.com/nim/large-language-models/1.13.0/structured-generation.html)
- [Nemotron 3 Super advanced deployment guide](https://docs.nvidia.com/nemotron/latest/usage-cookbook/Nemotron-3-Super/AdvancedDeploymentGuide/README.html)
- [Nemotron 3 Super open scaffolding resources](https://docs.nvidia.com/nemotron/latest/usage-cookbook/Nemotron-3-Super/OpenScaffoldingResources/README.html)
- [NVIDIA AI Enterprise EOL notices](https://docs.nvidia.com/ai-enterprise/lifecycle/latest/eol-notices.html)
- [NIM LLM release notes (2.1.7)](https://docs.nvidia.com/nim/large-language-models/latest/release-notes.html)
- [Nemotron 3.5 Super VL BF16 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16)
- [Nemotron 3.5 Decision 8B BF16 model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)
- [NVIDIA developer-forum model-updates post (Nemotron 4 Super, 3.5 Decision)](https://forums.developer.nvidia.com/t/nvidia-open-model-updates-nemotron-4-super-nemotron-3-5-decision-and-models-for-industry-workflows/390820)

### Sourcing gap carried forward

- **Parallel tool-call support and tool-call ID semantics are not publicly documented as of 2026-09-08.**
- **Whether reasoning traces must be replayed across turns is not publicly documented as of 2026-09-08.**
- **MCP support is not documented** on any Nemotron or NIM page reached — do not assert it.
- **Prompt caching is not publicly documented as of 2026-09-08** (only the `--kv-cache-dtype fp8` serving flag).
- **Data residency for `integrate.api.nvidia.com` is not publicly documented as of 2026-09-08.**
- **No per-repo deprecation policy exists for the Nemotron LLM weights**; NIM-container deprecations are published (see Retired) and conflict on dates between two NVIDIA pages. Nemotron 3.5 Bolt E4B's card, the Nemotron 3 Ultra/Super/Nano cards and the Ultra NIM day-0 guide were not re-opened on 2026-12-18; their facts carry forward from 2026-09-08. The remaining `as of 2026-09-08` gap statements (parallel tool calls, MCP, prompt caching, hosted-endpoint residency) were not contradicted by any 3.5 page opened.
- Context figures conflict between NVIDIA-owned pages (1M on the family/build pages, 256K native in the NIM day-0 guide and HF configs). Both are NVIDIA-owned; check the deployed repo's config.
- **The Mamba-2 SSM cache dtype conflicts between NVIDIA-owned pages for NVFP4 checkpoints.** The Super advanced deployment guide's general guidance and its latency-optimized Config A say `float32` for all checkpoint precisions; the NIM day-0 Ultra guide's "Additional Settings for NVFP4 Checkpoints" section and the Super guide's own throughput-optimized Config B instead say `float16` with `--enable-mamba-cache-stochastic-rounding`. Both are NVIDIA-owned; check which profile/config you are deploying before picking a dtype, rather than defaulting to float32 unconditionally.
- Pages that returned an empty body and could not be read: the nightly Ultra-Base cookbook README, the `latest` NIM function-calling page, and the `latest` NIM structured-generation page (the pinned `1.13.0` URL is cited instead). The Ultra NVFP4 model card exceeded the fetch size limit.
