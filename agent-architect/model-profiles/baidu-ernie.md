---
family: baidu-ernie
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Baidu ERNIE

**Sourcing status (2026-12-18): weights only — the hosted API is not sourced.** Baidu's `ernie.baidu.com` release page, the Qianfan model list and deep-thinking pages (`intl.cloud.baidu.com`), `cloud.baidu.com` docs and `ai.baidu.com` docs all **failed to open** (TLS handshake error, both through the fetch tool and curl). Opened and relied on: the `baidu` Hugging Face org listing, the `baidu/ERNIE-5.5-Flash-Preview` and `baidu/ERNIE-5.5-Flash-Base` model cards, the Preview repo's LICENSE file, and the `PaddlePaddle/ERNIE` GitHub README (whose news stops at 2025-11 and does not mention ERNIE 5.5). **API model IDs, context limits, pricing, thinking parameters, residency and deprecation for Qianfan are therefore not documented here.** Search results pointed at Qianfan pages (a model list and a deep-thinking guide on `intl.cloud.baidu.com`) that a later pass should open directly.

### Current models

- `baidu/ERNIE-5.5-Flash-Preview` — the only post-trained (instruct/thinking) ERNIE 5.5 checkpoint seen. MoE, 14B active; **280B total in the overview, 300B in HF metadata**; 43 layers (1 dense + 42 MoE), hidden 4096, 64 heads, 512 routed experts (top-10) + 1 shared expert, vocabulary 201,216. Context 1,048,576 tokens (serving examples default to 131,072; both SGLang and vLLM accept the full 1M). Text in, text out. Apache 2.0, "covering the Preview weights only." Repos: default (FP4 routed experts), `-FP8`, `-BF16`; the card recommends fine-tuning from BF16.
- `baidu/ERNIE-5.5-Flash-Base` (and `-BF16`) — pre-training checkpoint, **not a chat model** (completions endpoint); 280B / 14B active (safetensors metadata 286B); pre-trained at up to 128K, config enables 1M. Licence: "ERNIE 5.5 Flash Base Model License Agreement v1.0" (terms not read). Intended as a starting point for domain adaptation, instruction tuning and RL research.
- ERNIE-4.5 generation (GitHub README): `ERNIE-4.5-300B-A47B`, `-21B-A3B`, `-VL-424B-A47B`, `-VL-28B-A3B`, `-0.3B` (plus Base), including `-Thinking` variants for 21B-A3B and VL-28B-A3B; Apache 2.0; trained with ERNIEKit, served with FastDeploy. The README is dated to 2025-11 and is likely behind the current org.
- `baidu/ERNIE-Image-Aes` (8B, image) also listed; not assessed.
- The org listing showed only 8 of 43 repos, so other ERNIE repos may exist.

### API surface

- **Hosted API (Qianfan): not documented on the pages opened.** Do not infer endpoint, auth or API model IDs. A model name `ernie-5.5-flash-preview` appears in the lead for this pass and in the release-page URL slug, but no opened page confirms it as an API ID.
- Self-hosted: OpenAI-compatible servers. The card's curl examples use `temperature` 0.5 with `max_tokens` 512–1024 (illustrations, not recommendations).

### Reasoning state

- Thinking is on by default; `enable_thinking: false` turns it off; with it on, `reasoning_effort` takes `low` / `medium` / `high` (default `high`). Reasoning appears in `message.reasoning_content`, the answer in `message.content`.
- **Card inconsistency:** the deployment section says the model "always thinks before it answers," which contradicts the `enable_thinking: false` switch. Test the switch before relying on it.
- Whether reasoning must be echoed on multi-turn tool calls is **not documented on the pages opened**, and no chat template is given on the card.

### Tool semantics

- Only parser flags are documented, no format or `tool_choice` details: SGLang `--tool-call-parser ernie55 --reasoning-parser ernie55`; vLLM (v0.32.0 plus the **vLLM-ERNIE plugin**) `--tool-call-parser ernie5 --reasoning-parser ernie5 --enable-auto-tool-choice`. **Names differ per engine (`ernie55` vs `ernie5`).**
- ERNIEKit's README mentions function-call *training* for the 4.5 Thinking models but no tool-calling inference format.

### Modality support

- ERNIE 5.5 Flash Preview / Base: text only. ERNIE-4.5-VL models (28B-A3B, 424B-A47B) are the vision-language line on GitHub. Audio and video support are not documented on the pages opened.

### Context behavior

- Preview: 1M context (1,048,576); examples run 131,072. The card's SGLang example sets `--context-length 131072`; running at 1M needs explicit configuration. FP8 KV cache and an FP4 sparse-attention indexer are used in the vLLM example (`--kv-cache-dtype fp8`, indexer MXFP4).
- Hosted-API context, output caps and caching are not documented on the pages opened.

### Structured output path

- Not documented on the pages opened. Validate output client-side.

### Deployment & residency

- **Precision:** blockwise FP8 with routed experts in MXFP4 (W4A8, quantization-aware trained); FP8 and BF16 repos exist.
- **SGLang flags (card):** `--speculative-algorithm DSPARK --reasoning-parser ernie55 --tool-call-parser ernie55 --tp 4 --attn-dp-size 4 --context-length 131072 --enable-dp-lm-head --trust-remote-code`. **vLLM:** v0.32.0 plus the vLLM-ERNIE plugin, `--speculative-config` method `dspark` with 7 speculative tokens, `--enable-expert-parallel`, `--data-parallel-size 4`. Recommended draft blocks: up to 7 tokens at low concurrency, 2–3 at high concurrency. The Preview ships a DSpark draft head only. The card does not mention FastDeploy for ERNIE 5.5, although the GitHub README names FastDeploy for the 4.5 generation.
- **Licences:** Preview weights Apache 2.0 (LICENSE file read: Apache 2.0 text); Base weights under a separate Base Model License Agreement v1.0; ERNIE-4.5 Apache 2.0.
- **Residency:** nothing on Baidu's hosted-API data handling, regions or retention was reachable. Self-hosting the weights keeps data where you run it. Do not claim in-mainland-China processing.
- Hardware beyond the TP/DP layout is not stated.

### Known production failure modes

- Parser name mismatch between engines (`ernie55` in SGLang, `ernie5` in vLLM) and the need for a plugin on vLLM; stock vLLM will not parse tool calls or reasoning.
- The thinking switch is contradicted by the card's own deployment text.
- The Preview is a "Preview" snapshot: no stability or deprecation policy is documented.
- Parameter counts disagree (280B vs 300B; Base 280B vs 286B) between prose and HF metadata.
- Default serving context (131,072) is far below the advertised 1M.
- The Base checkpoint served through chat endpoints produces non-chat behaviour.

### Harness requirements

- Pin the engine plus plugin versions the card names; test one tool call and one reasoning round trip after every upgrade.
- Set `enable_thinking` and `reasoning_effort` explicitly and verify the off switch.
- Configure context length deliberately when you need more than 131,072.
- Do not treat Base weights as an assistant model.
- Do not rely on any hosted-API behaviour from this profile; source it first.

### Retired / migration targets

No retirement list or migration targets were reachable. The Preview naming and the HF org's multiple repos (Preview, FP8, BF16, Base, Base-BF16) imply a staged release, but no vendor page opened states a successor or sunset.

### Re-evaluate when

- The Qianfan model list, deep-thinking and pricing pages become fetchable, so API IDs, limits, `thinking` parameters, residency and deprecations can be sourced.
- A non-Preview ERNIE 5.5 instruct checkpoint ships, or the Preview is superseded.
- The card resolves "always thinks" versus the off switch, or ships a chat template.
- Baidu publishes a stock-engine parser (no plugin) for ERNIE 5.5.

### Primary sources

- [ERNIE-5.5-Flash-Preview model card](https://huggingface.co/baidu/ERNIE-5.5-Flash-Preview)
- [ERNIE-5.5-Flash-Preview LICENSE](https://huggingface.co/baidu/ERNIE-5.5-Flash-Preview/raw/main/LICENSE)
- [ERNIE-5.5-Flash-Base model card](https://huggingface.co/baidu/ERNIE-5.5-Flash-Base)
- [baidu HF org](https://huggingface.co/baidu)
- [PaddlePaddle/ERNIE on GitHub](https://github.com/PaddlePaddle/ERNIE)

### Sourcing gap carried forward

`ernie.baidu.com/release/ernie-5-5-flash-preview/`, `intl.cloud.baidu.com/en/doc/qianfan/*`, `cloud.baidu.com/doc/qianfan-docs/*` and `ai.baidu.com/ai-doc/AISTUDIO/*` all failed to open, so the whole hosted API (IDs, context, pricing, thinking params, `reasoning_content` handling, residency, deprecation) is unsourced. The Base licence text and release dates for every ERNIE 5.5 model are also unsourced. Secondary pages that claimed API IDs and limits were deliberately not used.
