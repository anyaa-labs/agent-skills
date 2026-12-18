---
family: deepseek
access: open-weight
scope: global
researched_date: 2026-12-18
---

# DeepSeek

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - Server-side tool names `deepseek_web_search` and `deepseek_read_url`, supported on deepseek-flash
> - Server-side search/fetch not billed separately from 2026-11-18 12:00 Beijing time (the changelog and standalone pricing do not show this)
> - DeepSeek advises Harness 0.2.1-rc.1 or later for the 1017 build
> - Anthropic-compatible model mapping, Responses/Codex catalog and deferred tool loading
> - `finish_reason: insufficient_system_resource` and `user_id` isolation

### Current models

| Model ID | Version | Architecture | Context | Max output |
| --- | --- | --- | --- | --- |
| `deepseek-flash` | DeepSeek-V4.1-Flash-1214 (updated in place from 1017 and the 2026-09-10 V4.1 launch under the same ID) | ~763B params total (Hugging Face Safetensors metadata); the card does not state a backbone/Engram split or active-parameter counts | 1M | 384K |
| `deepseek-v4-pro` | DeepSeek-V4-Pro-0813 | 1.6T total / 49B activated MoE | 1M | 384K |

Both support thinking (default) and non-thinking modes, with `low` / `high` / `max` effort. `deepseek-flash` is natively multimodal (image input); `deepseek-v4-pro` does not support vision. FIM completion (Beta) is non-thinking mode only on both. Open weights: `deepseek-ai/DeepSeek-V4.1-Flash` and `-1214` (MIT), plus the V4-Pro/V4-Flash repos. The legacy IDs `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` are retired models that the API still accepts and silently serves from V4.1-Flash-1214 (see Retired). **Source conflict on V4-Pro:** the 2026-09-10 release note says all `deepseek-v4-pro` requests route to V4.1 Flash at Flash rates from 2026-09-14 until V4.1-Pro launches, while the changelog says V4-Pro service continues with unchanged billing and the pricing page (read 2026-12-18) lists `deepseek-v4-pro` as DeepSeek-V4-Pro-0813. Verify what actually answers `deepseek-v4-pro` (response `model` field and behavior) before relying on it.

### API surface

- Three protocol surfaces (all support both current IDs): OpenAI Chat Completions and the OpenAI Responses API, both at `https://api.deepseek.com`, plus Anthropic Messages at `https://api.deepseek.com/anthropic`.
- **Anthropic model-name mapping is lossy and silent:** `claude-opus*` maps to `deepseek-v4-pro`; `claude-haiku*` and `claude-sonnet*` map to the Flash model (`deepseek-v4-flash` at last verification 2026-09-08; the Anthropic-compat page was not re-read 2026-12-18, so confirm the target is now `deepseek-flash`). Any unsupported model name silently maps to the Flash model rather than erroring, and `anthropic-version` / `anthropic-beta` headers are ignored on `/messages`. A harness routing by model name against this endpoint can silently downgrade.
- DeepSeek's published Codex model catalog declares `context_window: 1048576`, `apply_patch_tool_type: "freeform"`, `supports_parallel_tool_calls: true`, and the same low/high/max effort levels (verified 2026-09-08, not re-read since).
- **Server-side web tools (2026-11-13).** On `deepseek-flash`, the Messages, Responses and Chat Completions APIs accept server-executed `deepseek_web_search` and `deepseek_read_url` tools (thinking on or off), PDF/Office/image file input, and an optional safety-check parameter. Search and Fetch also exist as standalone APIs (`/v1/tools/search`, `/v1/tools/fetch`, 100 / 25 QPS account limits, 429 on excess). From 2026-11-18 12:00 Beijing time, server-side search/fetch triggered by model calls is not billed separately; results count as token usage. Standalone OCR, ASR and TTS APIs also launched. The tool-calls guide does not describe these tools' schemas or how they coexist with client function tools, and states deferred tool loading / `tool_search` cannot be combined with them.
- **Deferred tool loading** (`defer_loading`, `tool_reference`, `tool_addition` on Anthropic; `tool_search` on Responses) exists; Chat Completions does not support it (send a full new `tools` array per request) and `deepseek-v4-pro` ignores it, exposing all declared tools up front.

### Reasoning state

- Thinking is **on by default at effort `high`**. The toggle differs per protocol: OpenAI-shaped requests use `{"thinking": {"type": "enabled" | "disabled"}}` plus `reasoning_effort` (`low` / `high` / `max`); Anthropic-shaped requests use `{"reasoning": {"effort": "none" | "low" | "high" | "max"}}` (`none` disables) plus `output_config.effort`. The docs now state the mapping: minimal/low -> low; medium/high/xhigh -> high; max/ultra -> max. The Responses API column of the thinking-mode table is blank, so effort control there is undocumented.
- **Thinking mode silently ignores `temperature`, `presence_penalty`, and `frequency_penalty`** — accepted without error, no effect. `top_p` is model-specific: on `deepseek-flash` it applies only in thinking mode (values below 0.95 are treated as 0.95; fixed 1.0 and ignored in non-thinking); on `deepseek-v4-pro` it is ignored in thinking mode (fixed 0.95 with tool calling, else 1.0) and honored in non-thinking. A harness that tunes these per-call will see no behavior change and may misdiagnose why.
- **Reasoning-state echo rule is conditional on `tools`.** A request without `tools` need not pass `reasoning_content` back (if passed, it's ignored). A request **with** `tools` must pass back `reasoning_content` for all previous turns — including turns with no tool call — or the API returns a hard 400. Reasoning arrives in a `reasoning_content` field sibling to `content`; `usage` carries `reasoning_tokens`.
- Self-hosted (reference implementation) thinking control is a function kwarg, not a request field: `thinking_mode="thinking" | "chat"`, plus `drop_thinking` (default `True`), which is automatically disabled when tools are present — mirroring the hosted API's 400-on-missing-reasoning rule. (V4-era reference implementation; the V4.1 cards instead describe numeric reasoning effort 1-100 in `encoding.py`.) `reasoning_effort="max"` prepends a literal "Reasoning Effort: Absolute maximum..." block before the system message.

### Tool semantics

- Tool calling on the hosted API is OpenAI-shaped: max 128 functions, `tool_choice` supports `none` / `auto` / `required` / named. A `strict` schema-compliance mode exists and is marked **Beta**, requiring base URL `https://api.deepseek.com/beta`.
- **Self-hosted tool-calling wire format (V4 cards) is proprietary DSML, not OpenAI JSON; the V4.1 cards say tool calling is covered by `encoding.py` without documenting the syntax, so confirm per version.** Tool calls are emitted inside `<｜DSML｜tool_calls｜>` / `<｜DSML｜invoke name="fn"｜>` / `<｜DSML｜parameter name="p" string="true"｜>` markup (`string="true"` = raw string, `string="false"` = JSON value). Tool results come back wrapped in `<tool_result>` inside **user** messages, sorted to match the preceding `tool_calls` order. The vendor states the parser "does not attempt to correct or recover from malformed output" — a self-hosted harness owns recovery entirely.
- `finish_reason` includes a non-standard value: `insufficient_system_resource`. `user_id` (via `extra_body`) provides content-safety, KV-cache, and scheduling isolation; concurrency limits are 500 (`deepseek-v4-pro`) and 2500 (`deepseek-flash`). V4.1-Flash-1214 is documented as improved at parallel tool calls on long multi-step tasks and at background computer use inside an agent harness (needs an agent framework, permissions and explicit instructions); DeepSeek advises its own Harness 0.2.1-rc.1 or later for the 1017 build.
- For V4.1-Flash the model cards now document vLLM and SGLang launch paths; no `--tool-call-parser` flag is documented, so self-hosted tool calling still routes through `encoding.py` / `deepseek-recipe` (see Deployment & residency).

### Modality support

- `deepseek-flash` (V4.1) is natively multimodal: image input, text output. The earlier experimental vision ID is retired. `deepseek-v4-pro` has no vision. Server-side file input covers PDFs, Office files and images; standalone OCR/ASR/TTS APIs exist (2026-11-13).
- Treat any other modality claim as unverified.

### Context behavior

- 1M-token context, 384K max output on both current IDs. Vendor local-deploy guidance: V4 Think Max wants at least 384K; the V4.1-Flash-1214 card recommends 1M context and max_tokens of at least 256K.
- Long agentic loops with `tools` present carry the full-history `reasoning_content` echo burden above — context cost of a tool loop grows with every turn's reasoning, not just its output.

### Structured output path

- **JSON-mode only** — `response_format` supports `{"type": "json_object"}`; there is no `json_schema` path. The prompt (system or user) must also include the word "json" or the request errors. The docs warn JSON output "may occasionally return empty content," so external validation and retry remain mandatory regardless of mode.

### Deployment & residency

- **License: MIT** for V4 and V4.1 weights.
- **V4.1-Flash template state conflicts between cards:** the base V4.1-Flash card says no Jinja template is shipped; the -1214 card ships `chat_template.jinja` as reference only and calls `encoding.py` authoritative. Production guidance on both: `deepseek-recipe` (Rust library with Python bindings converting Messages / Chat Completions / Responses requests to the V4 prompt format). **V4 cards: no Jinja chat template is shipped.** Verbatim from the model card: "This release does not include a Jinja-format chat template. Instead, we provide a dedicated `encoding` folder with Python scripts" (`encode_messages(...)`, `parse_message_from_completion_text(...)` in `encoding_dsv4.py`).
- **V4 (Pro/Flash) cards document no vLLM, SGLang, TensorRT-LLM, or llama.cpp path; the V4.1-Flash and -1214 cards do document `vllm serve`, `sglang.launch_server` (port 30000, Docker image), Transformers and Docker Model Runner.** Quantized llama.cpp/Ollama builds referenced there are community-made. The vendor `inference/` reference implementation remains: `convert.py` then `torchrun generate.py --nproc-per-node ${MP}`, single- or multi-node. Vendor sampling recommendation: `temperature = 1.0`; `top_p` 1.0 (V4.1-Flash card also allows 0.95).
- Special tokens for self-hosting: `<｜begin▁of▁sentence｜>`, `<｜User｜>`, `<｜Assistant｜>`, `<think>` / `</think>`, `<｜latest_reminder｜>`. Roles supported by the encoder: `system`, `user`, `assistant`, `tool`, `latest_reminder`, `developer` — but the hosted API does not accept the `developer` role.
- **Residency:** the privacy policy on `cdn.deepseek.com` (reachable 2026-12-18) states DeepSeek collects, processes and stores personal data in the People's Republic of China, and may also store it on servers outside the user's country; it gives no fixed retention periods. That policy covers DeepSeek's services generally; no API-specific regional endpoint or data-processing-location option is documented. Self-hosting the MIT weights is the only documented route to controlled residency.

### Known production failure modes

- **Retired IDs keep answering, silently.** `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` are retired but still accepted and served by V4.1-Flash-1214 at Flash price; a pinned config sees behavior change with no error. The `deepseek-flash` version also moves in place (1017 -> 1214) under one ID, so there is no stable pin; re-run regression evals on changelog entries.
- The V4-Pro routing statements conflict across provider pages (see Current models).
- Missing `reasoning_content` on any prior turn once `tools` is present → hard 400, not a graceful degradation.
- Thinking mode silently ignoring sampling parameters, producing no error but no effect either.
- JSON mode returning empty content even when correctly configured.
- Anthropic-shaped requests silently mapping an unrecognized model name to `deepseek-v4-flash` instead of erroring.
- Self-hosted DSML tool-call parsing failing silently on malformed model output, since the vendor's own parser does not attempt recovery.

### Harness requirements

- Use `deepseek-flash` and `deepseek-v4-pro`; migrate off `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp`. The Flash ID is a moving version, so track the changelog and log the response `model` value.
- When `tools` are present, echo `reasoning_content` for every prior turn, including turns with no tool call, or expect a 400.
- Validate structured output outside the model; JSON mode has a documented empty-content failure mode.
- If self-hosting V4-Pro, budget for the DSML parser and `encoding_dsv4.py`; for V4.1-Flash use `encoding.py` or `deepseek-recipe` for prompt/tool formatting even when serving through vLLM/SGLang. Vendor parsers do not recover from malformed output.
- Computer-use or long-horizon agent loops on V4.1-Flash-1214 need the explicit permissions and instructions DeepSeek's release note calls out.
- Do not tune `temperature`/`top_p`/penalty parameters as a lever in thinking mode; they have no effect.

### Retired / migration targets

**`deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` were retired with the 2026-09-10 V4.1 Flash release.** The IDs are still accepted and served by V4.1-Flash-1214 at the Flash price (pricing page, 2026-12-18); migrate to `deepseek-flash`. The release note calls the routing temporary, so expect it to end without a stated date.

**`deepseek-chat` and `deepseek-reasoner` were retired on 2026-07-24 at 15:59 UTC** (per DeepSeek's V4 release note, verified verbatim: "deepseek-chat & deepseek-reasoner will be fully retired and inaccessible after Jul 24th, 2026, 15:59 (UTC Time)"). That date has passed — these IDs are dead, not scheduled for discontinuation.

The mapping during the transition window was **mode-split, not a single target**:

| Retired alias | Replacement |
| --- | --- |
| `deepseek-chat` | `deepseek-v4-flash`, **non-thinking** mode |
| `deepseek-reasoner` | `deepseek-v4-flash`, **thinking** mode |

Prior lineage (for historical audit context only, from the `/updates` changelog): 2025-12-01 both IDs → V3.2; 2025-09-29 → V3.2-Exp; 2025-09-22 → V3.1-Terminus; 2025-08-21 → V3.1; 2025-05-28 `deepseek-reasoner` → R1-0528; 2025-03-24 `deepseek-chat` → V3-0324. The V3.2-Speciale temporary endpoint expired 2025-12-15 15:59 UTC.

### Re-evaluate when

- Any config still references `deepseek-chat` or `deepseek-reasoner` (dead) or `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` (retired, silently rerouted).
- V4.1-Pro launches, or the `deepseek-v4-pro` routing question is resolved, or `deepseek-flash` moves past 1214.
- Server-side web tools are combined with client function tools or deferred tool loading.
- Switching between thinking and non-thinking modes, or between protocol surfaces (OpenAI Chat Completions, Responses API, Anthropic Messages) — the reasoning-state contract differs per surface.
- Self-hosting is proposed — verify the exact version's tool-call encoding path.
- A regulated deployment needs a residency or retention answer — the policy states PRC storage and no fixed retention periods.

### Primary sources

- [DeepSeek API updates](https://api-docs.deepseek.com/updates)
- [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing)
- [V4.1-Flash release, 2026-09-10](https://api-docs.deepseek.com/news/news260910/)
- [V4.1-Flash-1214 release](https://api-docs.deepseek.com/news/news261214/)
- [Search & Fetch](https://api-docs.deepseek.com/guides/search/)
- [DeepSeek privacy policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)
- [DeepSeek-V4.1-Flash model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash)
- [DeepSeek-V4.1-Flash-1214 model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
- [V4 release note, 2026-04-24](https://api-docs.deepseek.com/news/news260424)
- [V4-Pro GA, 2026-08-13](https://api-docs.deepseek.com/news/news260813)
- [Thinking mode](https://api-docs.deepseek.com/guides/thinking_mode)
- [Tool calls](https://api-docs.deepseek.com/guides/tool_calls)
- [Anthropic API compatibility](https://api-docs.deepseek.com/guides/anthropic_api)
- [Responses API](https://api-docs.deepseek.com/guides/responses_api)
- [JSON mode](https://api-docs.deepseek.com/guides/json_mode)
- [DeepSeek-V4-Pro model card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro)
- [DeepSeek-V4-Flash model card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash)

### Sourcing gap carried forward

Not re-read 2026-12-18: the Anthropic-compat and Responses API pages (mapping targets and Codex catalog values are as of 2026-09-08), and the official `deepseek-ai/DeepSeek-V4.1-Flash-1017` card. The 2026-09-10 note's V4-Pro phase-out conflicts with the changelog and pricing page. The 1214 and base V4.1 cards disagree on Jinja template shipping. The `deepseek-v4-pro[1m]` suffix remains undocumented. The model's tool-call wire format for V4.1 is not described on its cards. No API-specific data-location option is documented.
