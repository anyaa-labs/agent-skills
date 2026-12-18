---
family: openai
access: open-weight
scope: global
researched_date: 2026-12-18
---

# OpenAI GPT, Reasoning, and Realtime

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - `gpt-5-mini` and `gpt-5-nano` replacement rows (`gpt-6.1-terra`, `gpt-6-luna`) and `o3-pro`
> - `gpt-4o-mini` and `gpt-4.1-mini` (and snapshots) in the 2027-01-14 shutdown row
> - `tts-1-hd` and `gpt-4o-mini-tts` (all snapshots) in the 2027-01-06 row
> - The 2026-10-23 retirement list (`gpt-3.5-turbo-0125` through `o4-mini`, `gpt-4o-2024-05-13`, `gpt-4.1-nano`, `o3-mini`)
> - `gpt-5.6-sol`, `gpt-5.6-terra` and `gpt-5.6-luna` IDs as current previous-generation models
> - GPT-6 Astra rejects custom `temperature`, `top_p` and `logprobs`
> - Agents SDK release claims (v0.26.2, v0.27.0, the v1.0.0-alpha line, `max_completion_tokens` default)
> - Reasoning items are removed on a changed `safety_identifier` (GPT-6.2 onward)
> - 30-day Responses retention and background-mode storage (~10 min)
> - mTLS and X.509 workload identity federation reached GA on 2026-08-29

### API surface

- The Responses API is the documented surface for current models. OpenAI's own migration guide states plainly: **"Starting with GPT-5.4, Chat Completions does not support tool calling with `reasoning_effort` values other than `none`."** Chat Completions still exists and still does function calling, but not while reasoning effort is active — for any agentic system on a current OpenAI reasoning model, Responses is effectively mandatory.
- Use Agents SDK when application code owns orchestration, state, tools, approvals, handoffs, guardrails, or tracing.
- Use sandbox agents when files, commands, packages, ports, artifacts, snapshots, mounts, or human review are part of the product.
- **Agents SDK behaviour is version-gated, and two 2026 releases changed what a "safe default" is.** `openai-agents` **v0.22.0** (2026-08-19) began redacting terminal function-tool output rejected by agent output guardrails from replayable and persisted SDK state, and made non-streaming Responses that terminate `failed`/`incomplete` raise `ModelBehaviorError` instead of returning silently. **Any pin below v0.22.0 can leak guardrail-blocked tool output into its own trace/replay/persistence layer** — the state store meant for debugging or resumption ends up holding exactly the content the output guardrail was supposed to stop.
- **`openai-agents` v0.20.0 (2026-08-11) quietly changed the SDK's implicit default model to `gpt-5.6-luna`, with no major version bump.** This is a live instance of harness expiry: the harness's own bug fixes and defaults redefine what a safe configuration looks like, on a release timeline the application team is usually not tracking. Check the pinned SDK version, and check that the app names its model explicitly instead of inheriting the SDK default.
- **Rate-limit and spend failures are now three distinguishable conditions, not one.** Hard spend limits rolled out to all API Platform accounts the week of 2026-07-22: with "Enforce a hard limit" on, requests fail with a 429 carrying `organization_spend_limit_exceeded` or `project_spend_limit_exceeded` once tracked spend crosses the ceiling (enforcement is not instantaneous, so actual spend can slightly overshoot). Separately, on 2026-09-02 OpenAI split rate-limit semantics into the caller's own traffic rate (429, code `slow_down`) and model overload on OpenAI's side (503, code `server_is_overloaded`). **The spend-limit codes are terminal — they need a human or billing action, not a retry** — so a loop that treats every 429 alike will hammer a hard-capped account and burn latency for nothing, while `slow_down` (back off the caller's own request rate) and `server_is_overloaded` (transient vendor-side, retry with backoff) need different strategies from each other too.
- **The Agent Builder product, the Evals dashboard, and the `/v1/prompts` reusable-prompts API were shut down** (announced 2026-06-03; the deprecations page lists Agent Builder's shutdown as 2026-11-30, replacement Agents SDK or ChatGPT Workspace Agents). Any architecture guidance that assumed OpenAI Agent Builder as a harness option is now dead — a hit in code is an outage, not a plan item.
- **Agents API (public beta since 2026-09-10)** is a new hosted surface: computer use was added 2026-09-29, an `automations` tool lets agents schedule follow-ups (2026-10-23), `review: "auto_review"` lets a model approve or deny tool and permission requests (2026-10-30), and outcome evaluation with a separate evaluator and revision loop arrived 2026-12-14. Treat it as beta and re-verify before depending on it. Sandbox compute is billed only during active turns (2026-10-09).
- **Self-serve fine-tuning API shut down 2026-12-15**; existing fine-tuned models stay usable for inference until their base models shut down.
- **Agents SDK releases after v0.22.0 (pages visible: v0.26.0 onward):** v0.26.2 (2026-12-01) fixed a case where a previously rejected tool call could run after a tool-approval default changed, and made Chat Completions send `max_completion_tokens` by default on api.openai.com; v0.27.0 (2026-12-09) redacts mixed provider payloads and handled tool failures in SDK logs and keeps request data out of MCP transport errors. A separate `v1.0.0-alpha.*` line (alpha.3, 2026-12-02) makes `from openai_agents import Agent, Runner` select the Codex harness and removes the default turn limit (alpha.6); an unpinned install by distribution name can select v0. The release pages show no change to the SDK's default model after v0.20.0 (v0.22.0–v0.25.0 notes were not visible). Releases v0.22.0–v0.25.0 were not readable in this pass.
- **Error-code and tier changes:** the 2026-09-02 `slow_down` (429) / `server_is_overloaded` (503) split is confirmed on the changelog, and both may carry `Retry-After`, which should be honored. Usage tiers were simplified from five to three (Build, Launch, Grow) on 2026-10-06; service-tier restrictions and service-tier errors were documented 2026-10-21.

### Reasoning state

This is the dominant failure mode in OpenAI agent loops:

- `reasoning.effort` accepts `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, and supported values depend on the model. **`gpt-6-astra` rejects `none` with a 400; `gpt-6.1-sol` rejects `none` and `minimal` (default `medium`); `gpt-6.2-astra` and `gpt-6.2-sol` reject `none`; `gpt-6.3-astra` supports `low` through `max`.** GPT-6 Astra also does not support custom `temperature`, `top_p`, or `logprobs` (changelog 2026-09-03). `gpt-5.5` defaults to `medium`.
- **`reasoning.mode: "pro"`** (default `standard`) is available on supported GPT-5.6 and GPT-6 models (not `gpt-6.3-astra`); it bills at standard token rates but does more work, so token use rises. Deprecation replacements now cite `gpt-6.2-sol` with `reasoning.mode: pro` for the old `-pro` model IDs.
- **`reasoning.context`** (`auto` / `current_turn` / `all_turns`): GPT-5.6 models default to `all_turns` (as does `gpt-6.1-sol` support); earlier models default to `current_turn`. `all_turns` only works when earlier response items are accessible (`previous_response_id`, a conversation, or a full manual replay). **Reasoning carries over only within a model family** — GPT-5.6 models reuse each other's reasoning but not `gpt-5.5`'s.
- **Reasoning items are silently removed** on a model-family switch, downgrade, or organization/user switch, and from GPT-6.2 onward also on a changed `safety_identifier` or a modified prefix. Diagnose with `input_transformations` (reasons `prefix_mismatch`, `end_user_mismatch`, `model_mismatch`, `organization_mismatch`, `turn_boundary`). A router that swaps models mid-conversation loses reasoning continuity without an error.
- **Mid-conversation effort change** (GPT-6 and later, standard single-agent mode): add a `configuration_update` item with `reasoning.effort` before the next user message and leave request-level `reasoning.effort` unchanged to preserve prompt caching. **Persistent reasoning** (up to 24 hours per turn) entered beta in the Responses API on 2026-12-11.
- `max_output_tokens` covers reasoning plus visible tokens; hitting it yields status `incomplete` (reason `max_output_tokens`), possibly before any visible output. The reasoning guide suggests reserving at least 25,000 tokens.
- `reasoning.summary` (set to `"auto"` for the most detailed available summarizer) returns summaries in the `summary` array of the `reasoning` output item. Opt-in.
- **When using function calling, you must pass back the reasoning items returned with the last function call, plus all subsequent reasoning and function-output items.** Omitting them breaks reasoning continuity and wastes tokens.
- `previous_response_id` is the simplest stateful integration and carries reasoning across turns automatically.
- With `store: false` or Zero Data Retention, reasoning items carry an `encrypted_content` property by default; replay the encrypted tokens on subsequent calls to preserve reasoning without server-side storage. **This is the ZDR-compatible path and must be wired explicitly** — it does not happen for free.

### Tool semantics

- **Async tool calling and mid-turn steering** for GPT-6 Astra over WebSockets (2026-09-03). A `video_read` tool lets GPT-6.3 Astra choose video segments to inspect (2026-12-11).
- Hosted tools in the Responses API, by `type`: `web_search`, `file_search` (over vector stores), `tool_search` (deferred tool definitions — **only `gpt-5.4` and later support it**), `mcp` (remote MCP servers), and `function` for custom tools. Shell, computer use, image generation, and skills capabilities are referenced on the tools guide without full per-model specification — do not assert which models support them.
- **Chat Completions does not support function calling on `gpt-6-astra` or `gpt-6.1-sol`** (per the reasoning guide) — use Responses.
- Custom function tools take `strict: true` with `additionalProperties: false` for schema enforcement.
- Tool calls are trace objects, not just generated JSON — preserve call IDs, outputs, and reasoning items together across a multi-step tool loop.
- **OpenAI's `tool_search` and Anthropic's tool search tool solve the same context-bloat problem with the same deferred-definition mechanic.** A model-agnostic harness can abstract over both: discover and load tool definitions on demand rather than preloading a full MCP catalog, especially once a loadout crosses into double-digit tool counts.

### Modality support

- The GPT-6 line (GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna) and the GPT-5.6 family (Sol, Terra, Luna) cover text and image input, text output, multilingual capabilities, and vision; the models page describes Terra as suited to visual reasoning and computer use. The models page does not state GA vs preview status for any model.
- **GPT-Astra** is positioned as the flagship for complex reasoning and coding. No vendor page opened in this pass documents a specific computer-use/browsing/Codex-session emphasis for it beyond that — treat any such emphasis as unverified (see Sourcing gap carried forward).
- Specialized models on the current models page: image `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare` (and the `2.5` pair; `gpt-image-2` is deprecated), voice `gpt-live-1.1`, `gpt-realtime-2.1`, `gpt-realtime-2.1-mini`, `gpt-realtime-translate`, transcription `gpt-transcribe`, `gpt-live-transcribe`, `gpt-realtime-whisper`, security `gpt-6-cyber` and `gpt-5.6-cyber`, and GPT-Rosalind (life sciences, approved organizations, no API ID listed). `gpt-audio-1.5` was the documented replacement for the retired `gpt-audio` family in the earlier profile and was not re-checked.

### Context behavior

- Large context does not remove the need for relevance selection. Long conversations still need phase-aware handoffs and trace summaries.
- Treat cached/static context and per-turn dynamic state as separate cost surfaces.
- GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra and GPT-6 Luna each list a 1.05M-token context window with 128K max output on the models page (the earlier profile gave the same figures for GPT-6 Astra and the GPT-5.6 family; not re-checked for the 5.6 family).
- Prompt Cache Diagnostics are GA for GPT-5.6 and later (2026-09-08); 12-hour prompt caching exists with cache writes billed at 2.5x input (2026-10-20); background completion windows of two or eight hours run at 30% / 40% lower token rates than Standard (2026-11-17).

### Structured output path

- Use strict schemas for tool definitions and structured outputs where supported.
- For non-tool JSON, validate output before persistence or downstream actions.

### Deployment & residency

- OpenAI documents data residency across **10 regions**, each with its own prefixed domain: United States (`us.api.openai.com`), Europe/EEA + Switzerland (`eu.`), Australia (`au.`), India (`in.`), Japan (`jp.`), United Arab Emirates (`ae.`), Canada (`ca.`), Singapore (`sg.`), South Korea (`kr.`), United Kingdom (`gb.`).
- **Six regions now offer regional processing — United States, Europe, Australia, India, Japan, and the UAE. Four (Canada, Singapore, South Korea, United Kingdom) are regional storage only, not regional inference.** (The 2026-09-08 profile listed only US, Europe and UAE as processing regions.) This is load-bearing for a sovereignty audit: "data residency in Canada," for example, means storage in Canada, not inference in Canada.
- **Australia, India and Japan processing is narrow:** `/v1/chat/completions` and `/v1/responses` with `gpt-6-luna` only, and hosted tools are unavailable for regional processing in those three regions. The UAE remains model- and endpoint-limited: `/v1/chat/completions` (`gpt-5.6-luna`, `gpt-5.5-2026-04-23`, `gpt-5.2-2025-12-11`), `/v1/responses` (adds `gpt-5.5-pro-2026-04-23`), and `/v1/embeddings` (`text-embedding-3-large`); other UAE models and endpoints are storage-only. The residency page states UAE access requires contacting sales; image support in the non-US/EU regions requires additional approval.
- **EU residency and service tiers:** GPT-6.1 Sol, GPT-6.1 Terra, GPT-6 Sol and GPT-6 Luna support EU residency with Standard, Flex and Batch; GPT-6.3 Astra, GPT-6.2 Astra and GPT-6.2 Sol support US and EU with Standard and Fast (6.2 also Batch). Ultrafast: GPT-6.1 Sol supports US and EU; GPT-6.2 Astra, GPT-6.2 Sol and GPT-6 Astra Ultrafast are US only. Fast mode is not available with EU residency for GPT-6 Astra or GPT-6 Sol. From 2027-01-11 GPT-5.2, GPT-5.4 and GPT-5.4 mini with EU residency lose `service_tier` `fast`/`priority`.
- `/v1/files`, `/v1/vector_stores` and file uploads have no regional processing (storage only). In US/EU, hosted tools (Code Interpreter, File Search, Web Search, remote MCP) and Structured Outputs are listed as service-level supported.
- Non-US regions require approval for abuse-monitoring controls; image support in these regions requires approval for enhanced ZDR or enhanced modified abuse monitoring.
- Eligible endpoints for residency controls: `/v1/chat/completions`, `/v1/responses`, `/v1/batches`, `/v1/embeddings`, `/v1/audio`, `/v1/images`, `/v1/fine_tuning/jobs`, `/v1/moderations`, `/v1/realtime`.
- **Regional processing can be selected per request, not only per project.** OpenAI (earlier research pass): "As an alternative to creating a region-specific project, you can select regional processing for an individual request by using the prefixed domain with an API key from a project having Global geography" — e.g. `us.api.openai.com` / `eu.api.openai.com`. The prefixed domains above are confirmed on the current residency guide. Eligibility and retention requirements still apply, and the selected endpoint *and* model must support regional processing. This requires a Global project created with "Enable per-request data residency"; EU requests need an EU-region project key.
- **Audit consequence: "our project is EU-pinned" is no longer a sufficient answer.** Residency is now determined by the base URL each call actually uses, so a single Global-geography key can emit both in-boundary and out-of-boundary traffic depending on which client instance issued the request. Check the base URL at every call site, not just the project's geography setting — and treat a mixed-residency workload sharing one Global key as the specific shape to look for.
- Zero Data Retention excludes customer content from abuse-monitoring logs and **forces `store` to be treated as `false` even when the request sets it to `true`**. Requires prior OpenAI approval.
- **mTLS and X.509 workload identity federation reached GA on 2026-08-29** (not re-checked 2026-12-18), with certificates and identity providers configurable directly in the Platform console — an alternative to bearer-token API keys for service-to-service authentication. A leaked long-lived bearer key is a larger blast radius than a short-lived, certificate-bound identity, so for a production system check which path server-to-OpenAI auth actually uses rather than assuming the key is the only option.
- Responses API default retention is **30 days** when `store` is omitted or true (stored responses kept at least 30 days; abuse-monitoring logs up to 30 days). Background mode stores data for roughly 10 minutes to enable polling (earlier pass, not re-checked). `/v1/conversations`, `/v1/files`, `/v1/batches` and `/v1/fine_tuning/jobs` may store application state even under ZDR.
- Project API keys can now carry expiration dates (2026-09-10) and organization/project controls govern key creation (2026-09-15, Admin API 2026-12-04).

### Version-specific notes

- **Model naming drift:** the GPT-6 line now versions each tier independently — per the models page the current tiers are `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna`, while earlier IDs (`gpt-6-astra`, `gpt-6.2-astra`, `gpt-6.1-sol`, `gpt-6-sol`) remain referenced on the reasoning and residency pages. Match by tier name and exact ID, never by an assumed single version number. The changelog and models page are the only version evidence; the "View all" list on the models page was not fully enumerated.
- **GPT-6.3 Astra** (`gpt-6.3-astra`, 2026-12-11): flagship for complex reasoning and coding; 1.05M context, 128K output, `low`–`max` effort only, no `reasoning.mode: pro`; $8/$40 per MTok; knowledge cutoff May 18, 2026. **`gpt-6-astra`** (2026-09-03) rejects `none` and does not support custom `temperature`/`top_p`/`logprobs`. Cost tier: $$$$.
- **GPT-6.2 Sol** (`gpt-6.2-sol`): balances capability and cost; $2/$10 per MTok; also the replacement target for retiring `gpt-5`, `o3`, `gpt-5.1` and `gpt-5.3-codex`. Cost tier: $$$.
- **GPT-6.1 Terra** (`gpt-6.1-terra`): fast and efficient for visual reasoning and computer use; effort `none`–`max`; $1/$5. Cost tier: $$.
- **GPT-6 Luna** (`gpt-6-luna`): high-volume, cost-sensitive work; effort `none`–`max`; $0.10/$0.50; the recommended replacement for retiring `gpt-4o`, `gpt-4.1` and `gpt-4o-mini`; the only model on the Australia/India/Japan regional-processing list. Cost tier: $.
- **GPT-5.6 Sol / Terra / Luna** (`gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-5.6-luna`): previous generation, still referenced as deprecation replacement targets and residency-supported; default `reasoning.context` is `all_turns`. Prices not re-verified. Cost tiers: $$$$ / $$$ / $$.
- **GPT-Live-1.1 (`gpt-live-1.1`), GPT-realtime-2.1 / GPT-realtime-2.1-mini, GPT-realtime-translate, GPT-transcribe / GPT-live-transcribe / GPT-realtime-whisper**: Voice/audio runtime models (GPT-Live-1 GA 2026-09-10 at $0.05 per minute; outbound SIP calling through the Live API 2026-11-02). Evaluate VAD, interruption, live tool timing, transcript drift, and fallback behavior separately from text agents. Cost tier: varies by audio usage.
- **GPT-6 Cyber / GPT-5.6 Cyber**: specialized cybersecurity models — treat as narrow-purpose deployments, not general worker substitutes. `gpt-5.4-cyber` shut down 2026-10-01 and `gpt-5.5-cyber-preview` shuts down 2027-02-01.
- **Deprecated generation (`gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3`, `o3-pro`)**: deprecated 2026-06-11, scheduled shutdown 2026-12-11 — **as of 2026-12-18 the date has passed and the deprecations page still lists them with that date; treat these IDs as shut down** (verify with a live call before reporting). Do not carry forward mitigations written for those IDs without re-validating against the GPT-6 line.

### Known production failure modes

- Reasoning state dropped across tool calls.
- Generic Chat Completions endpoint used for a workflow that needs SDK state, background execution, approvals, or sandbox artifacts — or used with a reasoning-effort value it no longer supports (anything but `none` on GPT-5.4 and later).
- Realtime voice paths without VAD, interruption, transcript, or fallback contracts.
- Legacy prompt scaffolding retained after a model upgrade without eval — especially scaffolding built around the GPT-5 (pre-5.6) or o3 generation, whose listed shutdown date (2026-12-11) has passed.
- Reasoning continuity lost across a model-family switch, a changed `safety_identifier`, or a modified prefix (items silently removed) because the harness never inspects `input_transformations`.
- `gpt-4o`, `gpt-4.1`, `gpt-4o-mini` main snapshots still in code, with shutdown 2027-01-14; `gpt-4o-2024-05-13` and `gpt-4.1-nano` shut down 2026-10-23.
- Fine-tuning pipelines that assumed the self-serve fine-tuning API, which shut down 2026-12-15.
- Harness code still targets Agent Builder, the Evals dashboard, or `/v1/prompts` after their announced shutdown.
- A UAE deployment assumes regional *processing* everywhere the region is listed for residency, when in fact only three models on three endpoints qualify.
- `openai-agents` pinned below v0.22.0, so guardrail-rejected terminal tool output can still reach the trace, replay, and persistence layers.
- The Agents SDK's implicit default model relied on instead of an explicit model pin — v0.20.0 changed that default without a major version bump, and nothing in the app would have surfaced the swap.
- A retry layer that treats `organization_spend_limit_exceeded` / `project_spend_limit_exceeded` as retryable, or that collapses `slow_down` (429) and `server_is_overloaded` (503) into one undifferentiated backoff.
- Server-to-OpenAI authentication resting solely on a long-lived bearer key now that mTLS / X.509 workload identity federation is GA.

### Harness requirements

- Prefer Responses API for reasoning agents; use Agents SDK when application code owns orchestration, state, tools, approvals, handoffs, or observability.
- Preserve reasoning items with function-call outputs. In stateless/ZDR mode, request encrypted reasoning content and replay it with subsequent turns.
- Use sandbox agents when files, commands, packages, ports, artifacts, snapshots, mounts, or human review are part of the product.
- For realtime voice, define turn-taking, transcript source of truth, tool timing, and fallback channels.
- Before relying on `tool_search`, confirm the model is `gpt-5.4` or later.
- Pin `openai-agents` at v0.22.0 or later (v0.26.2+ for the tool-approval fix), pin the distribution and major version so an unpinned install cannot jump to the `v1.0.0-alpha` Codex-harness line, and pin the model explicitly rather than inheriting whatever default the SDK version ships with.
- Inspect `input_transformations` and `reasoning.context` on responses when switching models or editing prefixes in a reasoning loop.
- Honor `Retry-After` on `slow_down` / `server_is_overloaded`, and expect service-tier errors when requesting `fast`/`priority` under EU residency.
- Branch the retry layer on error code: spend-limit 429s are terminal and need billing/human action, `slow_down` means throttle the caller's own rate, and `server_is_overloaded` (503) is the transient vendor-side case where retry-with-backoff is the right response.
- Before deploying to Canada, Singapore, South Korea or the UK, confirm whether the requirement is data *storage* or data *processing* — those four are storage-only; Australia, India and Japan processing is `gpt-6-luna` on Chat Completions/Responses only, with no hosted tools.

### Retired / migration targets

| Announced | Shutdown | Models | Replacement |
| --- | --- | --- | --- |
| 2026-12-01 | 2027-06-01 | `gpt-realtime-2`; `gpt-live-1` | `gpt-realtime-2.1`; `gpt-live-1.1` |
| 2026-11-18 | 2027-01-11 | GPT-5.2, GPT-5.4, GPT-5.4 mini with EU residency and `service_tier` `fast`/`priority` | Standard processing (`service_tier: default`) or the GPT-6.2 family |
| 2026-11-10 | 2027-02-10 | `gpt-image-2`, `gpt-image-2-2026-04-21` | `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` |
| 2026-11-05 | 2027-02-01 | `gpt-5.5-cyber-preview` | most capable cyber model available to you |
| 2026-10-14 | 2027-01-14 | `gpt-4o`, `gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`, `gpt-4o-mini` (+ snapshot), `gpt-4.1`, `gpt-4.1-mini` (+ snapshots) | `gpt-6-luna` |
| 2026-10-01 | 2027-04-01 | `gpt-5.3-codex`; `gpt-5.4-nano`; `gpt-5.1` (+ snapshots) | `gpt-6.2-sol`; `gpt-6-luna`; `gpt-6.2-sol` |
| 2026-10-01 | 2027-01-06 | `tts-1`, `tts-1-hd`, `gpt-4o-mini-tts` (all snapshots) | `gpt-realtime-2.1-mini` |
| 2026-09-11 | 2026-10-01 — already past | `gpt-5.4-cyber` | most capable cyber model available to you |
| 2026-08-26 | 2027-02-26 | `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe-diarize` | `gpt-live-transcribe` or `gpt-transcribe` |
| 2026-07-20 | 2027-01-20 | `gpt-realtime`, `gpt-audio`, `gpt-4o-audio`, `gpt-realtime-mini`, `gpt-audio-mini` | `gpt-realtime-2.1`, `gpt-audio-1.5` |
| 2026-06-11 | 2026-12-11 — **past as of 2026-12-18** | `gpt-5` / `gpt-5-2025-08-07`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3` / `o3-2025-04-16`, `o3-pro` | current deprecations page names `gpt-6.2-sol` (`gpt-5`, `o3`), `gpt-6.1-terra` (`gpt-5-mini`), `gpt-6-luna` (`gpt-5-nano`), and `gpt-6.2-sol` with `reasoning.mode: pro` (`gpt-5-pro`, `o3-pro`); the earlier profile named the `gpt-5.6-*` family |
| 2026-06-03 | 2026-11-30 — past (Agent Builder per the deprecations page; the earlier profile gave 2026-10-31 → 2026-11-30 across components) | `/v1/prompts` API, Evals dashboard, Agent Builder | Migrate orchestration to Agents SDK or a custom harness; no drop-in model replacement |
| 2026-06-02 | 2026-12-01 | `gpt-image-1-mini`, `gpt-image-1.5`, `chatgpt-image-latest` | `gpt-image-2` |
| 2026-04-22 | 2026-10-23 — past | `gpt-3.5-turbo-0125`, `gpt-4-0613`, `gpt-4-1106-preview`, `gpt-4-turbo`, `gpt-4.1-nano`, `gpt-4o-2024-05-13`, `gpt-image-1`, `o1-2024-12-17`, `o1-pro-2025-03-19`, `o3-mini-2025-01-31`, `o4-mini-2025-04-16` | `gpt-5.6-*` / `gpt-image-2` |
| 2026-03-24 | 2026-09-24 — past | `sora-2`, `sora-2-pro`, Videos API | None (the deprecations page: no one-to-one replacement); shutdown date has passed |
| 2025-09-26 | 2026-09-28 — past | `gpt-3.5-turbo-instruct`, `babbage-002`, `davinci-002`, `gpt-3.5-turbo-1106` | `gpt-5.6-terra` |
| 2025-08-26 | **2026-08-26 — already past** | Assistants API (`/v1/assistants`, `/v1/threads`) | Responses API + Conversations API |

**The `gpt-5` / `o3` generation is now past its listed shutdown date (2026-12-11).** Treat any remaining `gpt-5-2025-08-07`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3-2025-04-16`, or `o3-pro` call as an outage-class finding unless a live call proves otherwise. **Unlike the 2026-09-08 profile, `gpt-4o` and `gpt-4.1` are now explicitly deprecated:** main snapshots (`gpt-4o`, `gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini`) shut down 2027-01-14 (replacement `gpt-6-luna`); `gpt-4o-2024-05-13` and `gpt-4.1-nano` shut down 2026-10-23 and `o3-mini` shut down 2026-10-23 (replacement `gpt-5.6-sol`/`gpt-5.6-luna` per the page). GPT-4.5 does not appear in any page fetched; do not assert a GPT-4.5 retirement date. The `gpt-5-chat-latest` / `gpt-5-codex` listed shutdown of 2026-07-23 is also past.

**The Assistants API row is the only *completed* shutdown in this table, and that changes the finding's severity.** Every other row is a future date, so the finding is "plan a migration". The Assistants API shut down on **2026-08-26**, so `/v1/assistants` and `/v1/threads` calls **fail outright today** — this is a live outage in the audited system, not a deprecation warning. Grep for `assistants.create`, `/v1/assistants`, `/v1/threads`, `openai.beta.assistants`, and `openai.beta.threads`; any hit is CRITICAL. Note the long tail here: it was announced a full year ahead (2025-08-26), which is exactly why a system can still be carrying it — the warning arrived long before anyone's current sprint.

### Re-evaluate when

- Changing between Chat Completions and Responses.
- Changing reasoning effort or moving to/from a `-pro` variant.
- Adding realtime voice or hosted/sandbox tools.
- Changing storage mode, ZDR, or stateless conversation handling.
- Any harness dependency on Agent Builder, the Evals dashboard, or `/v1/prompts` — these are shut down.
- Moving between GPT-6 tiers, switching model family in a reasoning loop, or adopting persistent reasoning / the Agents API (both beta).
- Any remaining use of `gpt-4o`, `gpt-4.1`, `gpt-5.1`, `gpt-5.3-codex`, `tts-1*`, or `gpt-realtime-2` ahead of their 2027 shutdowns; or a fine-tuning dependency now that the self-serve API is closed.
- Upgrading, or first pinning, the `openai-agents` SDK — its releases have changed both guardrail redaction and the implicit default model.
- Turning on a hard spend limit, or touching the retry/backoff layer at all.
- Moving server-to-OpenAI authentication to (or away from) mTLS / X.509 workload identity.

### Open-weight: gpt-oss

Folded into this profile rather than a separate family file — same vendor, and its one load-bearing operational fact is short enough to live here.

- **Models**: `openai/gpt-oss-120b` (117B total / 5.1B active MoE, last updated 2025-08-26), `openai/gpt-oss-20b` (21B total / 3.6B active, runs within 16GB memory, last updated 2025-08-26), `openai/gpt-oss-safeguard-120b` (updated 2025-10-29) and `openai/gpt-oss-safeguard-20b` (updated 2026-01-14) for safety-reasoning/content-labeling use cases. License: **Apache-2.0**.
- **The harmony response format is mandatory.** OpenAI states these models were trained on it and "should only be used with the harmony format as it will not work correctly otherwise." Calling `model.generate` directly requires applying it via the chat template or the `openai-harmony` package — this is the highest-risk self-hosting fact in the family.
- Reasoning effort is **Low / Medium / High, set in the system prompt** (literally `Reasoning: high`), not an API parameter — a different control surface than the hosted `reasoning.effort` field on GPT-5.6/GPT-6.
- Capabilities: function calling with defined schemas, built-in web browsing, Python execution, structured outputs.
- Deployment: vLLM (`vllm serve openai/gpt-oss-20b` — no documented tool-call-parser or reasoning-parser flag; the harmony format is expected to carry that structure), Transformers (including an OpenAI-compatible Serve option), Ollama, LM Studio, llama.cpp; the safeguard card adds SGLang and Docker Model Runner. MXFP4 quantization of MoE weights enables single-80GB-GPU deployment of the 120b variant.
- **Context window is not stated on any vendor page successfully fetched — not verified as of 2026-09-08** (`openai.com/index/introducing-gpt-oss/` returned HTTP 403). Do not assert a context-window number for gpt-oss.
- **This gpt-oss subsection was not re-verified in the 2026-12-18 pass** (the HuggingFace repos were not re-opened); treat its dates as of 2026-09-08. **No deprecation or retirement notices existed for any gpt-oss repo as of 2026-09-08.** Nothing has been removed from the HuggingFace org; residency is not applicable to a self-hosted open-weight release.

### Primary sources

- [OpenAI models](https://developers.openai.com/api/docs/models)
- [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations)
- [Reasoning guide](https://developers.openai.com/api/docs/guides/reasoning)
- [Tools guide](https://developers.openai.com/api/docs/guides/tools)
- [Migrate to Responses](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- [Your data](https://developers.openai.com/api/docs/guides/your-data)
- [OpenAI API changelog](https://developers.openai.com/api/docs/changelog)
- [Data residency](https://developers.openai.com/api/docs/guides/data-residency)
- [openai-agents-python releases](https://github.com/openai/openai-agents-python/releases)
- [OpenAI HuggingFace org](https://huggingface.co/openai)
- [gpt-oss-120b](https://huggingface.co/openai/gpt-oss-120b)
- [gpt-oss-20b](https://huggingface.co/openai/gpt-oss-20b)

### Sourcing gap carried forward

2026-12-18 pass: the models page (`developers.openai.com/api/docs/models`) lists four flagship models in full and only names the specialized models; GA/preview status is not stated, and its "View all" list was not enumerated. The changelog's "GPT-6 Sol" / "GPT-6.1 Sol" / "GPT-6.2 Sol" entries and the models page's current IDs were not reconciled beyond what is stated above. Agents SDK release notes for v0.22.0–v0.25.0 were not visible. The `gpt-audio-1.5` replacement, mTLS/X.509 GA, and the tool-search `gpt-5.4`+ gate were not re-checked. Items below that date to 2026-09-08 are unchanged.

`help.openai.com`'s model-release-notes page (the source named in the original research task) returned HTTP 403 and was not reachable; the retirement facts above come from the OpenAI-owned deprecations page instead. The tools guide does not enumerate per-model support for computer use, shell, image generation, or skills — treat those as referenced but unspecified per model. Realtime/voice runtime contract details (session limits, VAD, interruption semantics) were not fetched in the research pass and are not asserted here. **GPT-6 Astra's computer-use/browsing/software-engineering/Codex-session-continuity emphasis is not in the research brief** — it appears only in a pre-research planning document, not in any vendor page the brief cites. The brief supports only the purpose string ("our most capable model, built for the hardest end-to-end work") and the `reasoning.effort` `none`→400 behavior. Do not represent the broader emphasis as vendor-documented until it is independently verified.
