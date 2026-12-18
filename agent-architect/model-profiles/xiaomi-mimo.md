---
family: xiaomi-mimo
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Xiaomi MiMo

**Sourcing status (2026-12-18): good for the API, partial for open weights.** Opened: `mimo.mi.com` docs (model list, update log, deprecation log, deep thinking, structured output, hyperparameters, OpenAI and Anthropic API references, pay-as-you-go pricing, service agreement, V2.5 open-source and V2.6 release news, `llms.txt`), the `XiaomiMiMo` HF org listing and the `MiMo-V2.6-Flash-RL` and `MiMo-V2.6-Pro-RL` model cards, and the `mimo.xiaomi.com/blog` index. **Host moves:** `platform.xiaomimimo.com` redirects (302) to `mimo.mi.com/platform/`; the API host is `api.xiaomimimo.com`; docs live at `mimo.mi.com/docs`. The `mimo.xiaomi.com/blog` index showed only the 2025-12-16 MiMo-V2-Flash post and is stale relative to the docs.

### Current models

- `mimo-v2.6-pro` — flagship text/agent model; 1M context, 128K max output, "full-modal understanding," deep thinking, function calling, structured output, web search. 100 RPM / 10M TPM. Open weights on HF: `XiaomiMiMo/MiMo-V2.6-Pro-RL` (1.02T total / 42B active, 1M context, text+image+video+audio in, MIT). A sibling `MiMo-V2.6-Pro-MOPD` repo is also listed.
- `mimo-v2.6-flash` — same capability row and limits. HF `XiaomiMiMo/MiMo-V2.6-Flash-RL`: 309B total / 15B active (listing says 311B), 48 layers (39 SWA + 9 global attention), 256 routed experts / 8 active, 5-layer SWA MTP drafter, 1M context, MIT; `-MOPD` sibling also listed.
- `mimo-v2.6-pro-ultraspeed` — same model class for latency-sensitive production; custom rate limits, "contact the vendor"; premium real-time tier only (not in Batch API). No open-weight repo seen.
- `mimo-v2.5-asr`, `mimo-v2.5-tts`, `-tts-voiceclone`, `-tts-voicedesign` — speech models (8K context). Not assessed for agent use.
- `MiMo-V2.6-Distill-Qwen-9B` (HF, 9B, image-text-to-text) released alongside V2.6; licence not stated on the pages opened.
- Earlier open repos on the HF org: `MiMo-V2.5-Pro` (1T), `MiMo-V2.5` (311B), their `-Base` variants, and `MiMo-VL-7B-*`. The V2.5 release news says MIT, 1M context for both V2.5 models.
- **Which HF checkpoint (`-RL` or `-MOPD`) corresponds to the API model ID is not stated** on any page opened. The Flash-RL card describes MOPD only as a training stage.

### API surface

- OpenAI Chat Completions: `POST https://api.xiaomimimo.com/v1/chat/completions`. OpenAI Responses and Anthropic Messages (`https://api.xiaomimimo.com/anthropic/v1/messages`) are also documented. Auth: `api-key: $MIMO_API_KEY` or `Authorization: Bearer`.
- `thinking` is a non-OpenAI field; with the OpenAI Python SDK pass it via `extra_body`.
- Docs expose a Batch API and a web-search tool (`type: "web_search"`, plugin must be activated first, billed per call). `max_completion_tokens` default and cap are both 131,072 and include reasoning tokens.

### Reasoning state

- `thinking: {"type": "enabled" | "disabled"}`; **enabled by default** on all three v2.6 text models. Reasoning arrives in `reasoning_content`, separate from `content`.
- **Echo rule (OpenAI surface), verbatim in substance:** with thinking enabled and tool calls in history, every later request that includes a tool-call assistant message **must pass back its `reasoning_content` in full, otherwise the API returns HTTP 400.** Append the whole assistant message (`reasoning_content` + `tool_calls`), then `tool` messages with matching `tool_call_id`.
- Anthropic surface: docs only *recommend* keeping prior `thinking` blocks; a `signature` field exists but the page does not say when it is required or validated.
- In thinking mode `temperature` and `top_p` are **locked** to 1.0 and 0.95 (custom values are ignored). Outside thinking: temperature 0–1.5 (default 1.0), top_p 0.01–1.0 (default 0.95). The page does not say whether the lock applies outside thinking beyond the ranges.
- No `reasoning_effort` ladder is documented on the pages opened.

### Tool semantics

- `tool_choice`: **only `auto` is honoured**; any other value is dropped by the backend and treated as `auto` ("may change"). Same on the Anthropic surface, where `disable_parallel_tool_use: true` limits `auto` to one tool use.
- Function tools: `name` up to 64 chars of letters, digits, underscore, dash; `strict` field exists (default false). Parallel-call control on the OpenAI surface is not documented; `tool_calls` is an array.
- Tool messages may carry image, audio and video parts.
- Stop reasons on Anthropic surface include `content_filter` and `repetition_truncation` — handle both.
- Self-hosted parsers (both cards): `--reasoning-parser mimo --tool-call-parser mimo`, plus `--enable-auto-tool-choice` on vLLM.

### Modality support

- API v2.6 models accept `image_url`, `input_audio`, `video_url` (`fps` 0.1–10 default 2; `media_resolution` `default` | `max`) on user and tool messages; system/developer are text only; assistant content is text only. Output is text. Image, audio and video input is documented only for the three v2.6 models.
- Anthropic surface input formats: images jpeg/png/gif/webp/bmp; audio mpeg/wav/flac/mp4/ogg; video mp4/quicktime/x-msvideo/x-ms-wmv, via URL or base64.
- The v2.6 news says outputs in demos include code, front-end pages, SVG and more, but the API returns text.

### Context behavior

- 1M context and 128K max output for all three v2.6 text models. Cache-hit input is priced at a fraction of miss price; cache writes are free "for a limited time." The v2.6 release news says RL training "supports training with 1M context," which is a training claim, not a product limit.
- Batch pricing is roughly half of real-time (pay-as-you-go page); `mimo-v2.6-pro-ultraspeed` costs about 10x real-time `mimo-v2.6-pro`.

### Structured output path

- **`json_object` only.** Docs state it "only guarantees syntactically valid JSON"; it does not enforce fields or types, the prompt must request JSON, and a low `max_completion_tokens` can truncate into invalid JSON. `json_schema` is not mentioned on the structured-output page. The function tool schema accepts `strict`, but enforcement semantics are not documented. Validate client-side with a schema validator.

### Deployment & residency

- **Licence:** MIT on the V2.6 Flash-RL and Pro-RL cards; V2.5 release news also MIT. No licence is stated for the 9B distill on the pages opened.
- **Serving Flash-RL:** SGLang `--tp 8 --dp 2 --enable-dp-attention` with EAGLE multi-layer speculative decoding and both parsers set to `mimo`; vLLM TP 4 with `--generation-config vllm`. **Pro-RL:** SGLang TP 16 / DP 2 / EP 16 across two nodes; vLLM TP 8. The cards point to the image `vllm/vllm-openai:mimov25-cu129` and note stable vLLM may lag; FP8 tensors appear but the quantization scheme is not stated.
- **Residency (service agreement):** outside mainland China, Xiaomi will "store the relevant data on servers located in Europe and Singapore" (§4.4); customers may contact Xiaomi to select a storage region or restrict regions, "subject to legal compliance" and possible fees (§1.1). Governing law is Singapore with SIAC arbitration (§8.1). Mainland-China users are under separate in-PRC terms not opened. **Whether inputs are used for training is not addressed** in the agreement. Deletion is "within a reasonable period"; no fixed retention period.

### Known production failure modes

- Omitting `reasoning_content` on a tool-call turn with thinking on returns a hard 400 (OpenAI surface); agent frameworks that strip it break (the docs name TRAE, Cursor, Roo Code, Codex, GitHub Copilot CLI, Zed, AutoGen, Goose and others).
- `tool_choice` other than `auto` is silently downgraded — forced-tool designs will not be forced.
- Thinking silently overrides sampling parameters.
- Long reasoning consumes the same `max_completion_tokens` budget as the answer; truncated JSON in `json_object` mode.
- The deprecation page gives inconsistent times for the 2026-10-14 auto-routing (table 10:00, note 18:00 UTC+8); auto-replacement billed at the replacement's price.
- The HF `-RL` vs `-MOPD` ambiguity means a self-hosted checkpoint may not match API behaviour.

### Harness requirements

- Echo full `reasoning_content` (or `thinking` blocks) on every tool-call turn while thinking is on.
- Do not design around forced `tool_choice`; enforce tool use in the prompt and verify in the harness.
- Do not pass sampling overrides expecting effect in thinking mode.
- Give `max_completion_tokens` generous headroom; stream long thinking calls.
- Validate JSON output against the schema yourself.
- Pin parser flags `mimo` / `mimo` when self-hosting.

### Retired / migration targets

| Model IDs | Deprecated | Replacement |
| --- | --- | --- |
| `mimo-v2.5-pro` | 2026-10-21 10:00 (UTC+8); auto-routed from 2026-10-14 | `mimo-v2.6-pro` (adds multimodal understanding) |
| `mimo-v2.5` | 2026-10-21 10:00 (UTC+8); auto-routed from 2026-10-14 | `mimo-v2.6-flash` (`max_completion_tokens` default 32768 -> 131072) |
| `mimo-v2-pro`, `mimo-v2-omni`, `mimo-v2-flash` | 2026-06-30 | `mimo-v2.5-pro`, `mimo-v2.5`, `mimo-v2.5` (since deprecated again; chain to v2.6) |
| `mimo-v2-tts` | 2026-06-30 | `mimo-v2.5-tts` |

After the system-replacement time, requests to an old ID are routed to the replacement and billed at its price; after the deprecation time they return an error.

### Re-evaluate when

- `tool_choice` support widens, `json_schema` is added, or a `reasoning_effort` control appears.
- Xiaomi states which HF checkpoint matches the API model.
- A new MiMo generation lands (update log shows about one release every 2–4 months).
- The agreement is amended on training-use or region selection.
- Any config references a retired ID above.

### Primary sources

- [MiMo models list](https://mimo.mi.com/docs/en-US/quick-start/summary/model)
- [Model release log](https://mimo.mi.com/docs/en-US/updates/model)
- [Model deprecation log](https://mimo.mi.com/docs/en-US/updates/deprecate.md)
- [Deep thinking guide](https://mimo.mi.com/docs/en-US/quick-start/usage-guide/text-generation/deep-thinking.md)
- [Structured output guide](https://mimo.mi.com/docs/en-US/quick-start/usage-guide/text-generation/structured-output.md)
- [Model hyperparameters](https://mimo.mi.com/docs/en-US/api/guidance/model-hyperparameters.md)
- [OpenAI Chat Completions reference](https://mimo.mi.com/docs/en-US/api/chat/openai-api-post.md)
- [Anthropic API reference](https://mimo.mi.com/docs/en-US/api/chat/anthropic-api-post.md)
- [Pay-as-you-go pricing](https://mimo.mi.com/docs/en-US/price/pay-as-you-go.md)
- [Service agreement](https://mimo.mi.com/docs/en-US/quick-start/terms/user-agreement.md)
- [MiMo-V2.6 release news](https://mimo.mi.com/docs/en-US/news/latest/v2-6.md)
- [MiMo-V2.5 open-source news](https://mimo.mi.com/docs/en-US/news/latest/v2.5-open-sourced.md)
- [MiMo-V2.6-Flash-RL model card](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL)
- [MiMo-V2.6-Pro-RL model card](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL)
- [XiaomiMiMo HF org](https://huggingface.co/XiaomiMiMo)

### Sourcing gap carried forward

Not documented on the pages opened: `reasoning_effort` or budgets, the `signature` validation rule on the Anthropic surface, a mainland-China data-handling statement, training use of inputs, fixed retention periods, `json_schema` support, which HF checkpoint equals which API ID, licence of the 9B distill, and the exact lock behaviour of sampling parameters outside thinking. The `mimo.xiaomi.com/blog` index is stale and was not used for current facts. The `llms-full.txt` single-file docs and the Responses API reference were not opened.
