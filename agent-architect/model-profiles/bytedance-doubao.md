---
family: bytedance-doubao
access: api-only
scope: regional
researched_date: 2026-12-18
---

# ByteDance Doubao Seed

**Sourcing status (2026-12-18): good for Volcano Engine Ark (China), partial for BytePlus ModelArk (international).** Opened: the Ark model list (`docs.volcengine.com/docs/82379/1593703`; the read covered only about the first 8,000 characters, with the tables cut off), the Ark deep-thinking page, the structured-output page for the Responses API, the Chat API reference (first 100,000 of about 116,000 characters), the LTS mechanism page, the model deprecation notice (via `ark.volcengine.com`), and from BytePlus the ModelArk model catalog and data-processing page. The BytePlus region-availability pages returned no body. **`www.volcengine.com/docs/...` redirects (301) to `docs.volcengine.com`.** Doubao weights were not found in what was opened; ByteDance may publish open-weight Seed models elsewhere (not researched here), so `access: api-only` covers the Doubao Seed API line only.

### Current models

Two catalogs with **different IDs**: Volcano Engine Ark (China, `doubao-*`) and BytePlus ModelArk (international, `dola-seed-*` / `seed-*`).

- **Ark, recommended list:** `doubao-seed-evolving` (1024K context, 256K max output, "coding/Agent; weekly iteration" — a moving target, so pin with care), `doubao-seed-2-2-turbo-261215`, `coze-2-2-turbo-261215`, `doubao-seed-2-1-pro-260915`, `doubao-seed-2-1-lite-260915` (all 1024K context, 256K max output, 256K max thinking), `doubao-seed-2-1-turbo-260628` (256K).
- **Ark, "more models":** `doubao-seed-2-1-pro-260628` (256K), `doubao-seed-2-0-lite-260428` and `doubao-seed-2-0-mini-260428` (256K context, 224K input, 128K output; **LTS**), `doubao-seed-2-0-pro-260215` (marked "going offline soon"), `doubao-seed-character-260628` / `-251128` (128K; the older one has no thinking or structured output), `doubao-seed-translation-250915` (4K).
- **The Ark list also hosts third-party models** (DeepSeek V4 variants, GLM-5.x, `kimi-k3-1-pro-261024`). An Ark ID is therefore not necessarily a Doubao model.
- **BytePlus ModelArk catalog:** `dola-seed-2-1-turbo-260628` (256K), `seed-2-0-lite-260428` and `seed-2-0-mini-260428` (LTS, 256K, 224K input, 128K output), `seed-2-0-pro-260328`, `seed-2-0-code-preview-260328`.
- Non-text lines on the Ark list (names as shown): Seedance-2.5 (video), Seedream-5.5 (image). Seed-Evolving takes text, image, video and audio input and returns text.
- The trailing six digits look like a YYMMDD version date; the LTS page lists version dates matching them but does not define the suffix.

### API surface

- **Ark Chat Completions:** `POST https://ark.cn-beijing.volces.com/api/v3/chat/completions`, `Authorization: Bearer $ARK_API_KEY` (Access Key auth also supported). A Responses API (`previous_response_id`, `reasoning.effort`, `text.format`) and a Messages API (`output_config.effort`) are also documented; the model-list tool matrix shows which tools each API supports.
- BytePlus ModelArk has its own base URLs per region; they were not read.
- Deep thinking can run long: the docs recommend SDK timeouts of 30 minutes or more regardless of streaming, streaming where possible, and attention to TCP keep-alive.

### Reasoning state

- `thinking.type` `enabled` / `disabled` (Chat API; model support and defaults vary). Most Doubao Seed models default to enabled; `glm-5-4` and `glm-5-3-flash` are always on; `kimi-k3-1-pro` is always on and takes no `thinking` parameter. `doubao-seed-character-251128` has no thinking.
- `reasoning_effort` (Chat) / `reasoning.effort` (Responses) / `output_config.effort` (Messages): `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, with `ultra` on Chat and Messages only; values are remapped per model. Defaults: `high` for `doubao-seed-evolving`, Seed 2.2 turbo and Seed 2.1 models (where `minimal` or `none` turns thinking off); `medium` for Seed 2.0 lite/mini/pro and character-260628.
- **Summary versus raw reasoning.** Doubao-Seed-2.2 and 2.1 models, `doubao-seed-evolving`, `coze-2-2-turbo` and `doubao-seed-2-0-lite-260428` return a **thinking summary** in `reasoning_content` plus an **`encrypted_content`** blob; `doubao-seed-2-0-mini` / `pro`, GLM-5.x and DeepSeek-V4 return raw reasoning. `reasoning_effort` applies to raw reasoning only, not summaries. `reasoning_tokens` bills raw reasoning tokens.
- **Echo rule:** in multi-turn tool calls (agent scenarios) the encrypted reasoning **must be returned unmodified**. If both are sent, `encrypted_content` wins and `reasoning_content` is ignored; tampering makes it undecodable; sending only the summary degrades multi-turn tool reasoning; sending neither raises no error (silent quality loss).
- Ordinary multi-turn chat: prior reasoning is not concatenated into the next context; keep `reasoning_content` in history and the model decides whether to use it. Responses API: `previous_response_id` lets the platform keep context.
- Sampling: `temperature` is fixed at 1.0 for some models (e.g. `doubao-seed-2-2-turbo`, `doubao-seed-2-0-pro`) and `top_p` at 0.95 for some; frequency and presence penalties are not supported by Seed 2.0 and later; `logit_bias` and logprobs are unsupported on thinking-capable models; `stop` works only with thinking disabled on most thinking models.

### Tool semantics

- `tool_choice`: `none`, `auto`, `required` or a forced-function object; default `none` without tools and `auto` with tools. `parallel_tool_calls` default `true`. Most listed text models support function calling; the model-list matrix also marks knowledge base, MCP, web search, image processing and Apply Patch per model and API, but those tables were truncated in the read, so per-model support is unconfirmed here. BytePlus lists `seed-2-0-code-preview-260328` as "MCP not supported."

### Modality support

- Most Ark multimodal-understanding models accept image, video and document input; audio understanding applies to a subset. Seed-Evolving: text, image, video and audio in, text out. Exact per-model modality tables were cut off in the read.

### Context behavior

- Ark: 1024K context on the 2.2 and 2.1 pro/lite lines and `doubao-seed-evolving`, 256K on Seed 2.0 and the 2.1 turbo; output caps 128K–256K. **Conflict:** the Chat API reference limits `max_completion_tokens` to the range [1, 65536] (cannot be combined with `max_tokens`, which defaults to 4096) while the model list shows max outputs of 128K–256K. Test the real cap per model and API.
- Pricing shown on the Ark list was limited to Seedance-2.5, Seed-Evolving and Seedream-5.5 (e.g. Seed-Evolving 3 CNY per M non-audio input tokens, 15 CNY per M output, 0.15 CNY cache hit); other prices were not read. Per-model RPM/TPM limits are listed (e.g. 500 RPM / 1M TPM for `doubao-seed-2-1-pro-260915`, 30,000 RPM / 5M TPM for lite and 2.2 turbo).

### Structured output path

- Chat `response_format`: `json_object` or `json_schema` (`name`, `schema`, `description`, `strict` default `false`); Responses `text.format`. **Beta:** the docs say availability "may fluctuate with resources and platform load; use cautiously in production." `strict: true` applies to `json_schema` only. `json_schema` is recommended over `json_object` for several models; `glm-5-3-flash` supports `json_schema` only on the Responses API. The structured-output page's examples all set thinking to disabled and it does not describe interaction with thinking. On BytePlus, `seed-2-0-pro-260328` and `seed-2-0-code-preview-260328` show no structured-output support.

### Deployment & residency

- API-only; no weights in what was opened.
- **Ark (China):** endpoint `ark.cn-beijing.volces.com`; model-list links point at the `cn-beijing` region. **Data handling, retention, training use and mainland-only processing are not documented on the pages opened.** Do not claim mainland-only residency.
- **BytePlus ModelArk (international):** data-processing page states Customer Data processing is located in **Malaysia, Indonesia and/or the EU/EEA**; the load balancer is deployed in the same places; customer data is isolated per customer; BytePlus "will neither interfere with the data processing nor use Customer Data for its own model training" without prior authorization; content-safety filter input and output are kept **180 days in Malaysia**; no general deletion timeline is given. The model catalog says the Seed 2.0 models are also supported in `eu-west-1`; the region-availability pages that might qualify this returned no body, so per-model EU availability is unconfirmed.
- Choosing Ark versus ModelArk is the residency decision; IDs, regions and terms differ.

### Known production failure modes

- Dropping `encrypted_content` on multi-turn tool calls silently degrades reasoning with no error.
- Summary-versus-raw reasoning differs by model, so token accounting and `reasoning_effort` behave differently across Seed 2.0 mini/pro and 2.1/2.2.
- `doubao-seed-evolving` iterates weekly under one ID; behaviour can shift without a version suffix.
- `stop`, logprobs, `logit_bias` and penalty parameters error or are ignored on thinking models.
- The Chat API `max_completion_tokens` cap (65,536) is below published max outputs.
- Structured output is beta.
- Version-suffixed IDs retire on a 3–6 month cycle unless LTS.
- Ark and BytePlus IDs differ (`doubao-seed-2-0-lite-260428` vs `seed-2-0-lite-260428`); a config copied across clouds will 404.

### Harness requirements

- Echo reasoning (`encrypted_content` unmodified) on every tool-call turn.
- Set `thinking.type` and `reasoning_effort` explicitly; verify the remap for the model in use.
- Set client timeouts to 30 minutes or more; stream.
- Do not pass unsupported sampling, `stop` or logprob parameters to thinking models.
- Pin versioned IDs, subscribe to the deprecation notice, and prefer the LTS IDs for long-lived systems.
- Keep Ark and ModelArk ID tables separate.

### Retired / migration targets

| Model IDs | EOS (UTC+8) | Replacement |
| --- | --- | --- |
| `doubao-seed-1-6-250615`, `-251015`, `-vision-250815`, `doubao-seed-1-8-251228` | 2026-09-21 14:00 (past) | `doubao-seed-2-0-lite-260428` (LTS) |
| `doubao-seed-1-6-flash-250828`, `-250615` | 2026-09-21 14:00 (past) | `doubao-seed-2-0-mini-260428` (LTS) |
| `doubao-seed-1-8-251215`, `doubao-seed-1-6-lite-251015` | 2026-05-11 (past) | `doubao-seed-1-8-251228` / `doubao-seed-2-0-mini-260215` |
| `doubao-seed-1-6-thinking-250615` / `-250715`, `doubao-seed-1-6-flash-250715` | 2026-03-31 (past) | `doubao-seed-2-0-lite-260215` / `-mini-260215` |
| `doubao-seed-2-0-lite-260215`, `doubao-seed-2-0-mini-260215` | 2026-10-22 14:00 (past) | `doubao-seed-2-1-lite-260915` / `doubao-seed-2-0-mini-260428` (LTS); unmigrated endpoints auto-replaced with `doubao-seed-2-0-lite-260428` / `-mini-260428` |
| `doubao-seed-2-0-pro-260215` | **2027-01-22 14:00** (upcoming) | `doubao-seed-2-1-lite-260915`; auto-replacement not yet fixed ("determined before shutdown") |
| `doubao-seed-2-0-code-preview-260215` | in the same notice | `doubao-seed-evolving` |

Policy (deprecation notice): normal versions live about 3–6 months; at EOM new endpoints cannot be created, at EOS service stops and unmigrated endpoints switch to the named replacement or shut down; fine-tuned models stop on the day with no auto-switch. **LTS** versions get at least one year of support; the earliest offline date is a floor, not the date, and formal notice comes at least 3 months before shutdown. Listed LTS: `doubao-seed-2-0-lite-260428` and `doubao-seed-2-0-mini-260428`, earliest offline 2027-04-30.

### Re-evaluate when

- `doubao-seed-2-0-pro-260215` EOS (2027-01-22) or any new deprecation batch.
- LTS earliest-offline date (2027-04-30) approaches.
- `doubao-seed-evolving` changes terms or is versioned.
- Structured output leaves beta or the `max_completion_tokens` cap is lifted.
- BytePlus region-availability or residency text changes, or Volcano Ark publishes data-handling terms.

### Primary sources

- [Ark model list](https://docs.volcengine.com/docs/82379/1593703)
- [Ark deep thinking](https://docs.volcengine.com/docs/ark/deep-thinking?lang=zh)
- [Ark Chat API](https://ark.volcengine.com/region:cn-beijing/docs/chat-api)
- [Ark structured output (Responses API)](https://docs.volcengine.com/docs/ark/responses-api-structured-output?lang=zh)
- [Ark LTS mechanism](https://docs.volcengine.com/docs/ark/lts-mechanism?lang=zh)
- [Ark model deprecation notice](https://ark.volcengine.com/region:cn-beijing/docs/model-deprecation-notice)
- [BytePlus ModelArk model catalog](https://ai.byteplus.com/ark/region:ap-southeast-1/docs/model-list)
- [BytePlus ModelArk data processing](https://ai.byteplus.com/ark/region:ap-southeast-1/docs/BytePlus_ModelArk_Data_Processing)

### Sourcing gap carried forward

Not documented on the pages opened: Volcano Ark data residency, retention and training use; the BytePlus region-availability and base-URL tables (pages returned no body); the remainder of the Ark model-list tables and tool-support matrix (cut off); prices other than three models; the Messages API details; and whether ByteDance publishes open-weight Seed models (not researched). The `doubao-seed-2-0-code-preview-260215` entry comes from a note on the deprecation page without its own dates. The 2.2 and `coze-2-2-turbo` IDs are as shown on the Ark list; `coze-*` is Ark's own listing, not separately explained.
