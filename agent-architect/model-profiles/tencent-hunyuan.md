---
family: tencent-hunyuan
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Tencent Hy (formerly Hunyuan)

**Sourcing status (2026-12-18): partial.** Tencent's own pages opened for this pass: the `tencent/Hy3`, `tencent/Hy4` and `tencent/Hy4-FP8` Hugging Face cards, the `tencent` HF org listing, the `Tencent-Hunyuan/Hy3` GitHub README, the `Hy4` LICENSE file, and two Tencent Cloud TokenHub pages (the "Hy API Guide" and "Model pricing"). The `tencent.com` announcement posts and the `intl.cloud.tencent.com` copy of the API guide failed to open (TLS error), so release dates, launch claims and the legacy `hunyuan-*` API line are **not** sourced here. The brand is "Tencent Hy"; "Hunyuan" survives in the GitHub org name (`Tencent-Hunyuan`) and in older model names.

### Current models

- `hy4` / `tencent/Hy4` (and `tencent/Hy4-FP8`, `tencent/Hy4-base`) — MoE, 78 layers (1 dense + 77 MoE), 256 routed experts + 1 shared, 770B backbone (HF listing 774B), **49B text-active** per token plus a 1.23B ViT; 1M-token context (1,048,576); text + image in, text out; ships with a 3.3B DFly2 speculative drafter. Card gives no release date. The API page calls `hy4` the "official Hy4 release; adds visual understanding."
- `hy4-flash` — API-only as far as the pages opened show: "lighter, faster model for high-volume everyday tasks," 1M context, 960k max input, 64k max output. No `hy4-flash` repo appears in the HF org listing seen (first page only).
- `hy4-preview` — 1M context; marked "to be discontinued soon" on the API guide and "To Be Discontinued" on the pricing page; no date given on either.
- `hy3` / `tencent/Hy3` (and `Hy3-FP8`) — MoE, 295B total (HF lists 299B) / 21B active, 80 layers, 192 experts top-8, 1 MTP layer, 256K context, text only, Apache 2.0. API row: 256k context, 192k max input, 128k max output. Card says it follows a "Hy3 Preview launch in late April"; no exact date.
- `Hy-MT3-30B-A3B` (+ `-FP8`, `-GGUF`) and `Hy-MT3-7B` — translation models in the HF org. The pricing page also lists API IDs `hy-mt2-pro`, `hy-mt2-plus`, `hy-mt2-lite`. Neither was assessed for agent use.

### API surface

- **Tencent Cloud TokenHub**, international base `https://tokenhub-intl.tencentcloudmaas.com/v1`, `Authorization: Bearer <TokenHub API key>`. The API guide extract states it supports **OpenAI Chat Completions, OpenAI Responses and Anthropic Messages**; the code samples visible in the second read showed only `/v1/chat/completions`, so verify the other two paths before relying on them.
- Non-standard fields (`reasoning_effort`, `thinking`) go through `extra_body` in the OpenAI Python SDK.
- The pricing page has Singapore, Guangzhou and Silicon Valley tabs; the API guide shows only the international endpoint. A mainland-China endpoint is **not documented on the pages opened.**
- Self-hosted: OpenAI-compatible server from vLLM or SGLang, served model name `hy3` in the card examples.

### Reasoning state

- Self-hosted Hy3: `extra_body={"chat_template_kwargs": {"reasoning_effort": ...}}` with `"no_think"` (card calls it the default), `"low"`, `"high"` (recommended for math, coding, reasoning). Self-hosted Hy4: `"high"` (default) or `"no_think"` only.
- TokenHub: `thinking: {"type": "enabled"}` turns on deep thinking and the response then carries `reasoning_content`; `reasoning_effort` "defaults to `high`" for `hy4-flash`, `hy4`, `hy4-preview` and `hy3`. **This conflicts with the Hy3 card's `no_think` default** — treat default thinking as environment-specific and set it explicitly.
- Tencent states that from the Hy3 release "the model has adaptive thinking capability in tool call scenarios" (it sets reasoning depth by task).
- Whether `reasoning_content` must be echoed back on multi-turn tool calls is **not documented on the pages opened.**
- Recommended sampling (cards, Hy3 and Hy4): `temperature=0.9`, `top_p=1.0`.

### Tool semantics

- `tools` / `tool_choice` function calling is listed on TokenHub; the allowed `tool_choice` values and parallel-call behaviour are **not documented on the pages opened.**
- Self-hosted parser names differ by engine and generation: Hy3 — vLLM `--tool-call-parser hy_v3 --reasoning-parser hy_v3 --enable-auto-tool-choice`, SGLang `--tool-call-parser hunyuan --reasoning-parser hunyuan`; Hy4 — vLLM `--tool-call-parser hy_v4 --reasoning-parser hy_v4`, and the Hy4 SGLang command on the card shows **no parser flags**.
- Hy3 card claims "tool-call error recovery and efficiency improved" and SWE-Bench Verified accuracy varying within 4% across CodeBuddy, Cline and KiloCode scaffolds (vendor claim, not verified).

### Modality support

- `hy3`: text only. `hy4` / `Hy4-FP8`: text and image in, text out; the adapter handles video frames but the card's vLLM example sets `--limit-mm-per-prompt '{"image":1,"video":0}'`. Hy4's one-image-per-prompt example limit is a launch setting, not a documented model cap. `hy4-flash` modalities are not stated on the pages opened.

### Context behavior

- `hy4`, `hy4-flash`, `hy4-preview`: 1M context, 960k max input, 64k max output. `hy3`: 256k context, 192k input, 128k output. Hy4 uses sparse attention (selects top 2,048 tokens per the card).
- Prompt-cache pricing exists (a "Cache" column on the pricing page); cache semantics (TTL, breakpoints) are **not documented on the pages opened.**

### Structured output path

- `response_format`, `json_schema` or any structured-output mode is **not documented on the pages opened** (HF cards, API guide, pricing page). Validate output client-side.

### Deployment & residency

- **Licences diverge by generation.** `tencent/Hy3`: Apache 2.0 (per the card and README). `tencent/Hy4` / `Hy4-FP8`: **"Tencent Hy License"** — derived from Apache 2.0 ("This License is not the Apache License"), worldwide grant, **no territory clause** in the text read. §10 adds MaaS limits: a MaaS operator needs a separate written licence above **US$50M** aggregate worldwide revenue in any 12 months, or for a product with more than **100M MAU**; purely internal use is exempt. Quantized, distilled and merged models count as derivatives. Hy4 base's licence file was not read separately.
- **Self-hosting Hy3:** 8 GPUs, the card recommends H20-3e or larger-memory GPUs; vLLM with MTP speculative decoding (`--speculative-config.method mtp`, 2 tokens) and env `VLLM_FLASHINFER_ALLREDUCE_BACKEND=trtllm` as a stated workaround for an mnnvl workspace-size issue; SGLang needs `transformers>=5.6.0` and EAGLE speculative flags.
- **Self-hosting Hy4:** `vllm/vllm-openai:hy4` or `lmsysorg/sglang:hy4` images, `tencent/Hy4-FP8`, TP 8, `--attention-backend FLASHMLA_SPARSE`, DFly speculative decoding (`num_speculative_tokens` 5). Memory requirements are not stated.
- **Residency:** Tencent Cloud data-processing locations, retention, and training-use terms are **not documented on the pages opened.** Only the international (`tokenhub-intl`) endpoint is shown; do not claim in-country processing for any region.
- Tencent publishes a pricing page with a Hy4 limited-time discount (50% of list until 23:59:59 Beijing time on 2026-12-31). The same page lists third-party models (DeepSeek, GLM, Kimi, MiniMax, MiMo, Step) on TokenHub — TokenHub is a multi-vendor gateway, so a TokenHub model ID is not necessarily a Tencent model.

### Known production failure modes

- Default-thinking mismatch between self-hosted Hy3 (`no_think`) and TokenHub (`reasoning_effort` default `high`): the same prompt costs and behaves differently across the two.
- Parser names are not interchangeable (`hy_v3` / `hy_v4` in vLLM, `hunyuan` in SGLang); a wrong or missing parser silently leaves tool calls or reasoning in `content`.
- Hy4 FP8 serving examples depend on engine images tagged `hy4`; stock engine releases may not support the architecture.
- `hy4-preview` is on a discontinuation path with no published date.
- HF listing parameter counts (299B / 774B) differ from card prose (295B / 770B); use card prose and expect rounding differences in tooling.

### Harness requirements

- Set thinking and `reasoning_effort` explicitly per environment; do not rely on defaults.
- Pin the parser flag set per model generation when self-hosting; do not reuse Hy3 flags for Hy4.
- Budget output tokens separately for `hy3` (128k output cap) and the Hy4 line (64k cap).
- Check the licence per generation before offering a model as a service: Hy3 is Apache 2.0, Hy4 carries MaaS revenue and MAU triggers.
- Treat any `hy4-preview` dependency as temporary.

### Retired / migration targets

| Model IDs | Status | Replacement |
| --- | --- | --- |
| `hy4-preview` | "To be discontinued" — no date published on the pages opened | `hy4` (the official release, per the API guide) |

No other retirements are listed on the pages opened. The legacy `hunyuan-*` API line is not covered by the pages opened.

### Re-evaluate when

- `hy4-preview` gets a discontinuation date, or `hy4-flash` weights appear in the HF org.
- The Hy4 SGLang card gains parser flags, or a stock vLLM/SGLang release supports Hy4 without the custom images.
- The 2026-12-31 Hy4 discount ends.
- Tencent documents residency, retention or training-use terms for TokenHub.
- The `tencent.com` announcement pages become fetchable and can be used to source release dates.

### Primary sources

- [Hy3 model card](https://huggingface.co/tencent/Hy3)
- [Hy4 model card](https://huggingface.co/tencent/Hy4)
- [Hy4-FP8 model card](https://huggingface.co/tencent/Hy4-FP8)
- [Hy4 LICENSE](https://huggingface.co/tencent/Hy4/raw/main/LICENSE)
- [tencent HF org](https://huggingface.co/tencent)
- [Tencent-Hunyuan/Hy3 on GitHub](https://github.com/Tencent-Hunyuan/Hy3)
- [Hy API Guide (Tencent Cloud TokenHub)](https://www.tencentcloud.com/document/product/1300/80695)
- [TokenHub model pricing](https://www.tencentcloud.com/document/product/1300/78937)

### Sourcing gap carried forward

Not documented on the pages opened: reasoning-echo rules, `tool_choice` values, structured output, cache semantics, data residency, retention and training use, a mainland-China API endpoint and its terms, Anthropic/Responses endpoint paths, and `hy4-flash` modalities and weights. The `tencent.com` announcement pages and `intl.cloud.tencent.com` failed to open. Release dates for Hy3 and Hy4 are not stated on any opened page. The Hy3 license is taken from the card and README (Apache 2.0); no separate LICENSE file was read for Hy3.
