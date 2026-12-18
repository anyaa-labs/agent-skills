---
family: liquid
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Liquid AI (LFM)

**Sourcing status (2026-12-18): good for open weights and local serving, absent for any hosted API.** Opened: the Liquid AI blog post for LFM2.5-24B-A2B, `docs.liquid.ai` pages (migration guide, tool use, LFM2.5-24B-A2B model page), the HF cards for `LiquidAI/LFM2.5-24B-A2B` and `LiquidAI/LFM3-1.7B`, the `LiquidAI` HF org listing, and the LFM Open License text. **No Liquid-hosted API, API model IDs, or residency terms appeared on any page opened.** Liquid's lineup is mostly small, on-device models; the family is chosen for edge and private deployment, not for hosted-API residency.

### Current models

- **LFM3 generation** (HF org shows these as the most recently updated): `LFM3-1.7B` (+ `-Base`; text, post-trained, **256K context**), `LFM3-VL-2B` (vision-language), `LFM3-Audio-2B` (ASR, TTS, speech-to-speech), `LFM3-Omni-2B` (text, image, video and audio input).
- `LFM2.5-24B-A2B` — the largest LFM2.5 model: MoE, 24B total / about 2B active (card says 2.45B), 40 layers (30 gated short-convolution blocks + 10 GQA), 64 experts per MoE block with top-4 routing, 128K vocabulary, **131,072 context**, 16 languages, pretrained on 33T tokens. Blog post published 2026-10-13 (page last modified 2026-11-16). Reasoning-only model post-trained for tool calling and multi-step agent tasks. Also `-Base`, FP8, GGUF, MLX, ONNX and a 328M-parameter DSpark speculative drafter.
- Smaller LFM2.5: `LFM2.5-8B-A1B` (MoE, 1.5B active per the migration guide), `LFM2.5-2.6B`, `LFM2.5-350M`, `LFM2.5-230M`, `LFM2.5-VL-3B`, `LFM2.5-VL-450M`, `LFM2.5-VL-Extract` (image-to-JSON extraction), `LFM2.5-Embedding-350M`.
- The 16 languages on the 24B and LFM3-1.7B cards: English, Arabic, Chinese, French, German, Italian, Japanese, Korean, Portuguese, Spanish, Vietnamese, Thai, Indonesian, Hindi, Russian, Polish. Performance outside them is not stated.

### API surface

- **No hosted API is documented on the pages opened.** Access is by self-hosting: Hugging Face Transformers (`transformers>=5.0.0` for the 24B; LFM3 cards need `trust_remote_code=True`), vLLM, SGLang (OpenAI-compatible servers), llama.cpp (`llama serve`, GGUF), MLX (`mlx-lm>=0.32.0` for the 24B MoE; earlier versions "route experts incorrectly"), ONNX, Docker Model Runner.
- Roles `system`, `user`, `assistant`, `tool` are all real roles (a genuine `system` role, unlike Gemma). Prompts must go through `apply_chat_template`; the migration guide says not to reuse hand-written Qwen, Llama or Gemma tokens.

### Reasoning state

- `LFM2.5-24B-A2B` is **reasoning-only**: the chat template appends `<think>` to the assistant turn, the model "always thinks before answering," and the docs list no off switch ("Reasoning cannot be disabled"). Budget tokens for the trace.
- `LFM3-1.7B`: reasoning on by default (template ends with an open `<think>`); `enable_thinking=False` turns traces off but the card says this "can be inconsistent, especially for reasoning-heavy tasks." Reasoning from turns before the latest user message is dropped unless `preserve_thinking=True`.
- Reasoning-parser flag: the 24B docs page shows SGLang `--reasoning-parser qwen3-thinking`; the migration guide names no reasoning parser for any generation.
- Recommended sampling: 24B `temperature=0.1, top_k=50, repetition_penalty=1.05`; LFM3-1.7B general use `temperature=0.1, top_k=50, repetition_penalty=1.1`, math/STEM `temperature=1.0, top_p=0.95, top_k=20`. Blog eval settings (temperature 0.6 and others) are benchmark settings, not recommendations. The migration guide says to retune sampling per task.

### Tool semantics

- **Two incompatible tool-call formats.** LFM2 / LFM2.5: Pythonic call lists between `<|tool_call_start|>` and `<|tool_call_end|>` (e.g. `[get_candidate_status(candidate_id="12345")]`); "Output function calls as JSON" in the system prompt switches to JSON; tool results go in a `tool` turn (some templates wrap them in `<|tool_response_start|>` / `<|tool_response_end|>`). LFM3: XML — tools in `<tools>…</tools>`, calls as `<tool_call><function=name><parameter=…>`, results in `<tool_response>`, reasoning in `<think>…</think>` before calls; documented as a superset of `qwen3_coder`.
- LFM3 needs `function.arguments` as a Python mapping (`json.loads` JSON strings first) and `skip_special_tokens=False` when decoding a tool call.
- **Parser names conflict across pages.** The migration guide gives serving parsers `qwen3_coder` (LFM3) and `lfm2` (LFM2/2.5); the 24B docs page shows SGLang `--tool-call-parser lfm2`; the tool-use page says it "doesn't document a dedicated tool parser for any serving engine"; the LFM3-1.7B card lists no parser flags. Use the migration guide's names and verify against your engine version.
- `tool_choice` is **not documented**; steer via system prompt. Parallel calls: shown for LFM3-Audio and LFM3-Omni (omni may return only one of several expected calls, so loop), not documented for LFM2/2.5.
- Deferred tool loading is documented (`defer_loading: True` plus a `search_tools` tool returning `tool_reference` parts, expanded into `<additional_tools>`); it relies on chat-template support, so check your engine. Tool definitions count against context; 100+ tools are flagged as a concern.

### Modality support

- LFM3-VL-2B and LFM2.5-VL: image input; LFM3-Audio-2B: ASR, TTS and speech-to-speech; LFM3-Omni-2B: text, image, video and audio in. Do not prefill a thinking block for LFM3-Audio tool calls. Omni needs `generation_mode="text"` for tool calls and `"audio"` for speech; `suppress_mixed=True` and `suppress_audio_out=True` give tool-call-only output on Audio. `LFM2.5-24B-A2B` and `LFM3-1.7B` are text only. LFM2.5-VL-Extract targets image-to-JSON extraction.

### Context behavior

- `LFM2.5-24B-A2B`: 131,072 tokens (up from 32,768 in earlier LFM2.5 sizes per the blog). `LFM3-1.7B`: 256K tokens combined input and output; the card's benchmarks ran it at 262,144. The card's RULER-128K comparison shows LFM3-1.7B at 65.56 versus LFM2.5-2.6B at 1.15, so do not assume long-context quality carries across generations.
- The 24B blog recommends pairing with retrieval or web search for knowledge-heavy tasks; the card reports it trailing Qwen3.6-35B-A3B on several benchmarks (vendor-stated).

### Structured output path

- No `response_format` / JSON-schema or grammar-constrained decoding path is documented on the pages opened for the text models. Tool calls and `LFM2.5-VL-Extract` (image-to-JSON) are the only structured paths named. Validate output client-side.

### Deployment & residency

- **Licence: LFM Open License v1.0** (`lfm1.0`) — not an OSI licence. Grants are worldwide and royalty-free with no territory clause, but **commercial rights apply only below a revenue threshold of US$10M annual revenue** for the Legal Entity (affiliates included). The text is internally inconsistent on the boundary ("$10,000,000 or more" in the definition versus "not exceeding" in §5 and "exceeds" in the summary), so confirm with Liquid at or near the threshold. Qualified non-profits are exempt for non-commercial or research use. Attribution and modification notices are required; no copyleft; trademarks excluded; non-compliance terminates the licence. Check this before treating any LFM model as free for a commercial product.
- **Serving specifics (24B):** vLLM `uv pip install vllm==0.34.0` with `enforce_eager=True` per the docs page (the HF card shows a bare `vllm serve`); SGLang with `--tool-call-parser lfm2 --reasoning-parser qwen3-thinking`; llama.cpp via `-hf LiquidAI/LFM2.5-24B-A2B-GGUF`. DSpark speculative decoding requires a patched or recent SGLang (PRs named on the page) or llama.cpp build (`--spec-type draft-dspark`), and the llama.cpp drafter sidecar "cannot run alone." The vendor reports 2.4x output throughput (up to 3.1x) on a B300 at concurrency 1 and 1.7x at concurrency 256.
- **Edge targets named:** Apple, AMD, Qualcomm and Nvidia hardware including Apple M5 Max and AMD Ryzen AI Max+ 395 (vendor claim).
- **Residency:** self-hosting means data stays where you run it. No hosted-service data handling is documented on the pages opened.

### Known production failure modes

- Format drift between generations: a parser or prompt built for LFM2.5 Pythonic calls will not read LFM3 XML calls, and vice versa.
- Conflicting parser guidance across docs pages; a missing parser leaves raw tool markup in `content`.
- `enable_thinking=False` on LFM3 may still produce traces.
- Reasoning-only 24B inflates token use; low `max_tokens` truncates mid-reasoning.
- Old MLX versions mis-route MoE experts; DSpark needs unreleased-at-writing engine builds.
- Low recommended temperature (0.1) combined with a repetition penalty can reduce diversity in sampling-based eval harnesses.

### Harness requirements

- Pick the parser by generation (`lfm2` for LFM2/2.5, `qwen3_coder` for LFM3) and test one real tool round trip per engine version.
- Reserve reasoning-token budget for the 24B; do not rely on disabling thinking on either model.
- Decode with `skip_special_tokens=False` when extracting tool calls on LFM3.
- Pass tools through the chat template; send arguments as mappings.
- Gate commercial use on the licence revenue threshold.
- Keep tool lists short or use deferred loading.

### Retired / migration targets

The migration guide documents moving *to* LFM from other model families (choose a model by memory, latency and quality; switch to the model's chat template; retune sampling; set the generation's parser; use the generation's LoRA target modules). It lists no deprecations or retired LFM models, and no Liquid-hosted model IDs exist on the pages opened. Within the family, the LFM3 text model (`LFM3-1.7B`) is positioned for the 1B–4B range and the LFM2.5 line for sub-1B and MoE sizes.

### Re-evaluate when

- Liquid documents a hosted API, API model IDs or residency terms.
- A LFM3 MoE or larger LFM3 text model ships (none seen at 24B scale).
- Parser names or reasoning-parser guidance are unified across docs pages.
- The licence threshold or wording changes.
- Engine releases ship native DSpark or LFM3 parser support.

### Primary sources

- [LFM2.5-24B-A2B blog post](https://www.liquid.ai/blog/lfm2-5-24b-a2b)
- [LFM2.5-24B-A2B docs page](https://docs.liquid.ai/lfm/models/lfm25-24b-a2b)
- [Tool use docs](https://docs.liquid.ai/lfm/key-concepts/tool-use)
- [Migration guide](https://docs.liquid.ai/guides/migration-guide)
- [LFM2.5-24B-A2B model card](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)
- [LFM3-1.7B model card](https://huggingface.co/LiquidAI/LFM3-1.7B)
- [LiquidAI HF org](https://huggingface.co/LiquidAI)
- [LFM Open License](https://www.liquid.ai/lfm-license)

### Sourcing gap carried forward

Not documented on the pages opened: any hosted API or API IDs, residency and data handling for a hosted service, structured-output or constrained decoding, `tool_choice`, parallel tool calls for LFM2/2.5, a reasoning-parser name for LFM3, a retirement policy, and release dates for the LFM3 models (the LFM3-1.7B card gives none; its blog link is dated "Oct 27"). The licence boundary wording is internally inconsistent. LFM2.5 and LFM3 models other than the two cards named above were not individually opened.
