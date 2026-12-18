---
family: mistral
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Mistral

**Sourcing status: improved but still partial.** The 2026-12-18 pass resolved several API IDs from the Mistral models page, its deprecation table, release notes and two model pages: `mistral-large-2512` (Large 3), `mistral-large-4-0` (Large 4), `mistral-medium-3-5` and `mistral-medium-latest` (Medium 3.5), `mistral-5-flash` and `mistral-5-nano`, `codestral-2508` / `codestral-latest`, `voxtral-mini-2602`, `voxtral-mini-transcribe-realtime-2602`, `voxtral-mini-tts-2603`, `mistral-ocr-4-0`, `labs-leanstral-1-5`, `zai-glm-5-2` / `glm-5-2`. **The 2026-09-08 profile recorded two conflicting spellings for Medium 3.5 (`mistral-medium-3505` and `mistral-medium-3.5-26.04`); the deprecation table now shows a third, `mistral-medium-3-5`, which is the one to use, but the older spellings were not retested.** The current-models table on the models page shows no API IDs for GA models, and the model-ID naming scheme is inconsistent (date suffixes `-2512`/`-2508`, dash-separated versions `-3-5` / `-4-0` / `-5-flash`, `-latest` aliases). **Do not infer a convention; confirm any other ID against the live API reference** (`GET /v1/models`) before hardcoding it. Several facts below rest on a single page or on search-result summaries and are marked as such.

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - `mistral-5-flash` and `mistral-5-nano` API IDs come from the announcement only; the models page lists none
> - Context-window figures for GLM 5.3/5.4 and DeepSeek V4.1 Flash ("1M context")
> - Large 3 specifications (256K, Apache-2.0, 41B/675B)
> - Mistral 5 preview appears in the changelog

### Current models

Named by product line, not by unverified API ID (see caveat above):

- **Mistral 5 Flash / Mistral 5 Nano** — announced **2026-12-17**, **preview** ("these are preview releases"). API IDs `mistral-5-flash` and `mistral-5-nano`. Open-weight MoE: Flash 422B total / 24B active, Nano 95B total / 7B active (Nano runs on a single Hopper GPU). Text + image in, text out; tagged Agentic, Coding, Multimodal, Reasoning, with a "(max)" setting referenced in charts but **no reasoning-effort parameter, tool-calling format, or context window stated on the announcement**. License: "Mistral Ecosystem Open-Weight 5" (described as modified MIT; free unless you make significant money from them as a model hoster or large company; testing and benchmarking permitted). Pricing per 1M tokens: Flash $0.21 in / $0.025 cached / $0.60 out; Nano $0.105 / $0.0125 / $0.30. Available on the Mistral platform, OpenRouter, and Mistral Vibe (paid). Search-result summaries of Hugging Face repos cite a 1M-token context and Preview repos — not Mistral-owned API pages; unverified.
- **Mistral Large 4** (`mistral-large-4-0`, version v26.10) — "hybrid instruct-and-reasoning MoE with multimodal input"; 1M-token context; 1,050B total / 52B active (HF `mistralai/Mistral-Large-4-1T-A52B`); **Mistral Ecosystem Open Weight License**; input chat, image, audio, file; features listed: Structured Outputs, Function Calling, Document QnA, Prefix, Chat Completions, Batching, Agents & Conversations, built-in connectors; $0.7 in / $0.07 cached / $2.1 out per 1M tokens. **Status conflict:** the model page says GA, while the release notes record Large 4 entering public preview on 2026-10-06 — treat as unresolved. Release notes (2026-10-29): Large 4 reasoning effort "now supports low, medium, and high only" (so earlier values existed and were removed; the page states no default).
- **Mistral Medium 3.5** (`mistral-medium-3-5`, floating alias `mistral-medium-latest`; version 26.04) — frontier-class, agentic/coding focus; Modified MIT per the earlier pass. **Now deprecated: deprecation 2026-10-31, retirement 2027-04-30** per the deprecation table (no replacement named in the fetched summary).
- **Mistral Large 3** (`mistral-large-2512`) — 256K context, Apache-2.0, open weights, MoE 41B active / 675B total, released 2025-12-02. **Now deprecated: deprecation 2026-10-31, retirement 2027-04-30.**
- **Mistral Small 4** — hybrid model unifying instruct, reasoning, and coding. Apache-2.0 (earlier pass). **Ministral 3** — 14B / 8B / 3B, text + vision (earlier pass). Both still listed on the models page.
- **Third-party open-weight models served on Mistral's platform:** Z.ai GLM 5.3 (GA 2026-09-28), GLM 5.3 Flash (2026-10-22), GLM-5.4, and DeepSeek V4.1 Flash 1017 — 1M-token context each where stated. **GLM 5.2 (`zai-glm-5-2`, `glm-5-2`) deprecated 2026-09-29, retires 2026-10-31.**
- Specialized (current per the models page): **OCR 4.1** (OCR 3 kept for existing integrations), **Codestral Embed**, **Mistral Embed**, **Voxtral Small** (audio input), **Voxtral Mini Transcribe 3 / Realtime 3 / Small Transcribe 3**, **Voxtral Mini TTS 3** (voice cloning, 35+ languages), **Shieldstral** and **Mistral Moderation 2** (128K), **Clipstral** (open-weight embeddings for images/video/text), **Timestral 1.0** (time-series forecasting), **Crashstral**, **Magistral Small / Medium**, **Mistral 7B**. Voxtral 3 entered public preview 2026-10-20. The earlier Voxtral TTS CC BY-NC 4.0 non-commercial license and Leanstral 1.5 (`labs-leanstral-1-5`, retired 2026-09-30) were not re-checked / are retired.

**License varies per model, not per family** — Modified MIT, Apache-2.0, the Mistral Ecosystem Open Weight License (Large 4) / Open-Weight 5 license (Mistral 5), and CC BY-NC 4.0 (non-commercial, earlier pass) all appear in the lineup. Check the specific model before assuming permissive licensing.

### API surface

- Function calling and structured output are documented across the lineup, including Mistral Large 3 and 4, Devstral, Magistral, and Ministral 3. Mistral Large 3 and Large 4 list structured outputs, function calling, document QnA, chat completions, batching, and the agent/conversation APIs.
- **Managed platform surface is expanding fast (release notes, Sep–Dec 2026):** Managed Agents with tracing and evals (2026-11-05), HTTP API connectors / webhooks / triggers (2026-11-05), Voice Agents (managed real-time bidirectional voice pipeline, 2026-10-20), Managed Deployments (public preview, 2026-10-09), a managed search index for agents (2026-10-30), and Workflows GA with Workflows SDK v4 (2026-12-03 and 2026-12-17). The release notes list titles only; none of these were opened. All are stateful surfaces, so the ZDR exclusions below very likely apply — not verified for the new ones.
- **Security advisory MAI-2026-003** (2026-09-14) concerns Vibe shell permission vulnerabilities; if the harness runs Mistral Vibe, check its patched version (advisory text not opened).

### Reasoning state

- No persistent or hidden reasoning state is vendor-documented for the current lineup. Treat as short-chain unless the exact model and provider evals prove long-chain stability.
- **Whether Mistral Small 4's hybrid reasoning mode has an explicit toggle (request parameter vs. prompt) is not verified** — the model-card URL 404'd during research. Do not assume a specific toggle mechanism without checking the live docs first.

### Tool semantics

- A `tools` array of JSON-schema function specs, each requiring `type: "function"` plus `function.name`, `function.description`, `function.parameters` (with `required`).
- `tool_choice`: `"auto"` (default) / `"any"` (forces a tool) / `"none"`. `parallel_tool_calls`: `true` (default, model decides) / `false` (forces sequential).
- JSON mode still needs an explicit prompt instruction to reliably produce JSON — do not assume implicit compliance from `response_format` alone.

### Modality support

- The generalist line (Medium 3.5, Large 3, Small 4, Ministral 3) is multimodal text + vision. Specialized models are modality-specific: OCR 4.1 (documents), Voxtral (audio/TTS), Embed (embeddings). Do not infer multimodal support from the family name alone — check the specific model.

### Context behavior

- Confirmed context figures: Mistral Large 3 **256K** (earlier pass); Large 4 **1M** (model page); GLM 5.3 / GLM 5.3 Flash / DeepSeek V4.1 Flash **1M** (models page); Mistral Moderation 2 **128K**. Mistral 5 Flash/Nano context is not stated on the announcement. Treat other windows as unverified until checked against the live model card.

### Structured output path

- Use JSON mode or function calling, plus an explicit "output JSON" / format instruction in the prompt — Mistral's own function-calling schema does not guarantee compliance without it.

### Deployment & residency

- **Self-hosting gap: Mistral's own vLLM page documents only `--tokenizer_mode mistral`, `--config_format mistral`, and `--load_format mistral`, illustrated with Mistral NeMo, Mistral Small, and Pixtral-12B — examples that are stale relative to the current lineup.** Mistral does **not** document a `--tool-call-parser` flag on its own vLLM page at all. vLLM's own (not Mistral-owned) docs describe a `mistral` tool parser requiring `--enable-auto-tool-choice --tool-call-parser mistral`, but that guidance comes from vLLM, not Mistral. **Self-hosting Mistral with working tool calls almost certainly requires a parser flag Mistral itself does not document** — budget for third-party/community verification before relying on it in production.
- **Zero Data Retention (ZDR)** is available on paid plans for **stateless endpoints only**: `/v1/chat/completions`, `/v1/fim/completions`, `/v1/embeddings`, `/v1/moderations`, `/v1/chat/moderations`, `/v1/classifications`, `/v1/chat/classifications`, `/v1/ocr`, `/v1/audio/speech`, `/v1/audio/transcriptions`. It applies across models except Labs models. **ZDR does not apply to Agents, Batch, Conversations, Libraries, the Files API, Vibe Work, or Chat.** This is the load-bearing constraint for any residency- or retention-sensitive deployment: the moment an agent harness uses Mistral's agent or stateful surface, ZDR is off, even if it's on for the plain chat-completions calls elsewhere in the same system.
- **EU hosting**: Mistral's Help Center states EU-default hosting with GDPR Art. 46 safeguards for transfers — but the dedicated ZDR docs page itself makes no geographic claim. Treat the EU-default claim as Help-Center-sourced, not API-reference-sourced, and re-verify before using it as a compliance guarantee.
- For a residency-constrained deployment, self-hosting the Apache-2.0 models (Large 3, Small 4, Ministral 3) is the only path that avoids the ZDR/stateful-surface gap entirely — but see the vLLM tool-parser gap above before assuming that path is turnkey.

### Known production failure modes

- Implicit JSON-mode assumptions producing non-conformant output.
- Limited self-correction in long tool loops.
- Using fast-worker-tier models for reviewer/planner roles they were not evaluated for.
- Self-hosting via vLLM without a working tool-call parser, because Mistral's own docs stop short of the flag that makes tool calls parse correctly.
- Assuming ZDR coverage extends to an agent/conversation/batch workflow when it is explicitly excluded.

### Harness requirements

- Keep sessions short and validate output externally regardless of structured-output mode.
- Include explicit output-format instructions even when JSON mode is requested.
- Re-verify any Mistral model ID against the live API reference (`GET /v1/models`) before hardcoding it into routing config; do not rely on `-latest` aliases for stability.
- If self-hosting for residency reasons, validate the tool-call parser end-to-end before production — do not assume Mistral's documented vLLM flags are sufficient.
- Confirm ZDR applies to the specific endpoint in use (stateless list above) before relying on it for a retention commitment.

### Retired / migration targets

The Mistral models page now carries the deprecation table inline (the dedicated URLs that 404'd in the earlier pass were not needed). Dates below are from that page as summarized on 2026-12-18; the full table of 30+ older rows was **not** read row by row, so re-fetch it before citing any date not listed here.

| Model | API ID | Deprecated | Retires |
| --- | --- | --- | --- |
| OCR 4.0 | `mistral-ocr-4-0` | 2026-09-29 | 2026-09-30 |
| Leanstral 1.5 | `labs-leanstral-1-5` | 2026-09-29 | 2026-09-30 |
| GLM 5.2 | `zai-glm-5-2`, `glm-5-2` | 2026-09-29 | 2026-10-31 |
| Mistral Large 3 | `mistral-large-2512` | 2026-10-31 | 2027-04-30 |
| Mistral Medium 3.5 | `mistral-medium-3-5` (alias `mistral-medium-latest`) | 2026-10-31 | 2027-04-30 |
| Voxtral Mini Transcribe 2 | `voxtral-mini-2602` | 2026-10-31 | 2027-04-30 |
| Voxtral Mini Transcribe Realtime | `voxtral-mini-transcribe-realtime-2602` | 2026-10-31 | 2027-04-30 |
| Voxtral TTS | `voxtral-mini-tts-2603` | 2026-10-31 | 2027-04-30 |
| Codestral 25.08 | `codestral-2508`, `codestral-latest` | 2026-11-30 | 2026-12-31 (13 days away as of 2026-12-18) |

Older models (Mistral Medium 3 / 3.1, Mistral Small 3.2, Magistral variants, Pixtral Large, Devstral variants, legacy Mistral 7B / Mixtral) have deprecation or retirement dates between February and August 2026 and earlier — several already past. The page does not name replacements in the fetched summary, so a migration target (Large 4, Mistral 5, Medium 3.5's successor) is a design decision to verify. **Note the practical trap:** a `-latest` alias such as `codestral-latest` or `mistral-medium-latest` points at a model that is itself being deprecated — floating aliases do not protect against retirement.

### Re-evaluate when

- Changing structured-output mode, model tier, or function-calling transport.
- Self-hosting is proposed — the tool-call parser gap above must be resolved first.
- Any workflow moves from a stateless endpoint (ZDR-eligible) to Agents/Batch/Conversations/Libraries/Files/Vibe Work/Chat (not ZDR-eligible).
- Any Mistral model ID needs to be hardcoded — re-verify it against `GET /v1/models` first (naming is inconsistent).
- A pinned model reaches its deprecation or retirement date (Large 3 and Medium 3.5 retire 2027-04-30; Codestral 25.08 retires 2026-12-31), or a Mistral 5 / Large 4 preview becomes GA.
- Adopting Managed Agents, Voice Agents, Workflows, or Managed Deployments (stateful; ZDR scope unverified).

### Primary sources

- [Models overview](https://docs.mistral.ai/getting-started/models/models_overview/)
- [Changelog](https://docs.mistral.ai/getting-started/changelog)
- [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0)
- [Mistral 5 announcement](https://mistral.ai/news/mistral-5/)
- [Models](https://docs.mistral.ai/models)
- [Mistral Large 3 model card](https://docs.mistral.ai/models/model-cards/mistral-large-3-25-12)
- [Function calling](https://docs.mistral.ai/capabilities/function_calling/)
- [vLLM local deployment](https://docs.mistral.ai/models/deployment/local-deployment/vllm)
- [Zero data retention](https://docs.mistral.ai/admin/monitor-comply/zero-data-retention)
- [Mistral HuggingFace org](https://huggingface.co/mistralai)

### Sourcing gap carried forward

**2026-12-18 pass:** opened the models page, the changelog, the Large 4 model page, and the Mistral 5 announcement. **Not re-opened:** the function-calling, ZDR, and vLLM pages, the Large 3 model card, and the full deprecation table (read via a summary that listed only the late-2026 rows) — those sections carry forward from 2026-09-08. Unresolved: Large 4 status (GA on the model page vs public preview in the release notes of 2026-10-06), whether `mistral-large-4` is a valid alias in addition to `mistral-large-4-0`, Medium 3.5's replacement, Mistral 5 context window and reasoning controls, Mistral Small 4's reasoning-mode toggle, exact replacement mappings in the deprecation table, and ZDR scope for the new managed surfaces. A web-search summary of unrelated Hugging Face repos also showed community fine-tunes with names such as `NemoChonk-*`; those are not Mistral-owned pages and were not relied on.
