---
family: sarvam
access: open-weight
scope: regional
researched_date: 2026-12-18
---

# Sarvam AI (India)

**Regional note:** Sarvam is selected for Indic-language and voice coverage as often as for capability. As of 2026-12-18 `www.sarvam.ai/trust-center` is reachable (it returned HTTP 403 on 2026-09-08) and states hosting, certification and residency claims, recorded under Deployment & residency as **vendor-stated, not independently audited**. The SOC 2 report is available only under mutual NDA.

### Current models

- `sarvam-105b` — chat/reasoning LLM, 105B-parameter MoE with Multi-head Latent Attention, 128K context, Apache 2.0 per the model docs. **Weights moved to Sarvam-105B-1711 on 2026-11-22 under the same model IDs** (no code changes needed per Sarvam) — behavior can shift without an ID change. Reasoning is on by default at `low`; `reasoning_effort=None` turns it off; reasoning tokens count toward completion tokens, so a small `max_tokens` can be consumed by reasoning. `n` must be 1 (HTTP 400 otherwise; platform-wide since 2026-11-07).
- `sarvam-105b-conversations` — real-time dialogue / voice-agent variant, 32K context; always runs with reasoning off and ignores `reasoning_effort`.
- **Sarvam Prism** — built on Sarvam 105B; text -> probabilities (Decisions API), 32,768 tokens per question; API ID not listed.
- **Saaras v4** — speech-to-text, now "Recommended; default ASR" (23 languages); the changelog uses ID `saaras:v4` and adds word-level timestamps via `timestamp_granularity` (2026-11-26; older `with_timestamps` to be deprecated). **Saaras v3** remains the self-hostable ASR; output modes `transcribe`, `translate`, `verbatim`, `translit`, `codemix`.
- **Bulbul v4 Flash** — text-to-speech, latest (10 languages). **Bulbul v3** — active, still the API default when `model` is omitted (11 languages); 38 Indic voices per the self-hosted page. **Bulbul V3 end-of-life on Voice Agents moved from 2026-11-10 to 2026-11-30; move agents to Bulbul V4.**
- **Sarvam Instant Voice Cloning** — Beta, 12 Indian languages. Breaking changes: 2026-11-06 `remove_background_noise` defaults to `true` on `POST /voices/create`; 2026-12-07 default sample rate 22050 Hz and stream default WAV; `POST /voices/create` returns 422 with `failure_reasons` for rejected clips (2026-12-17).
- **Mayura** — text translation (11 languages).
- **Sarvam Translate** — text translation (23 languages).
- **Sarvam Vision** — document intelligence / OCR (23 languages).
- **Token Factory (`/v2`) third-party open-weight models, as listed 2026-12-18** (the models page does not name originators; context from the page): GLM-5.3 and GLM-5.3 Flash (1,048,576), Gemma 4 31B (262,144), DeepSeek V4.1 Flash 1017 and 1214 (1,048,576; changelog IDs `deepseekv4.1-flash-1214` added 2026-12-15, `-1017-interactive` 2026-11-07), Qwen 3.8 27B (262,144, `qwen38-27b`), `clef` and `embeddinggemma-2` (serverless 2026-12-07), and, on Provisioned Throughput enabled per organisation, DeepSeek V4 Pro (1,000,000) and Kimi K3.1 Pro (1,048,576; `kimi-k3.1-pro` replaced `kimi-k3`, which with the `mimo-v2.6-*` models was removed 2026-11-06). The earlier GLM-5.2 and DeepSeek V4 Flash entries are no longer on the page. The "not tuned for Indian languages" caveat was recorded 2026-09-08; the language column now says "see model page" or "not published" and was not re-verified. Treat them as not Indic-evaluated by Sarvam.

### API surface

Base URL `https://api.sarvam.ai`; chat at `/v1/chat/completions`, plus `/v2/chat/completions` for the re-served open-weight models. Chat Completions return one completion per request on all models (`n` > 1 is HTTP 400, since 2026-11-07). Auth uses a proprietary `api-subscription-key` header; the docs state the endpoint "additionally accepts `Authorization: Bearer <key>` for OpenAI-compatible tooling" — that is an OpenAI-compatible chat-completions *shape*, not a claim of full API equivalence. Official Python and JavaScript SDKs; REST, WebSocket, and batch endpoints.

### Reasoning state

Not documented as a distinct provider-managed state (no thought-signature or encrypted-reasoning contract described on any reachable page). `sarvam-105b` is described as a chat/reasoning LLM but no cross-turn reasoning-echo requirement is stated — treat as an open question rather than a confirmed absence.

### Tool semantics

**Tool/function calling is documented** for the chat models, with function schemas and `tool_choice`. Not documented for the speech, TTS, translation, or vision product surfaces — those are non-conversational APIs and calling them "tool-capable" would be a category error.

### Modality support

- Modality is speech- and document-first as much as text: ASR (Saaras), TTS (Bulbul), and OCR/doc-AI (Sarvam Vision) are separate product surfaces from the chat LLM, not modalities of a single multimodal model.
- **Voice-first optimization is confirmed**: `sarvam-105b-conversations` is explicitly a real-time dialogue / voice-agent variant, and Bulbul v3 ships 38 Indic voices — a routing decision for a voice agent should prefer this variant over the base chat model.
- **Language coverage is asymmetric across products — this is a capability boundary, not a preference:**
  - **11 languages** for `sarvam-105b`, `sarvam-105b-conversations`, Bulbul v3, and Mayura: Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Odia, English.
  - **23 languages** for Saaras v3, Sarvam Vision, and Sarvam Translate: the 11 above plus Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, Dogri. (The docs landing page writes "Meitei" for Manipuri — same language.)
  - An agent that transcribes a request in, say, Assamese via Saaras and then routes to `sarvam-105b` for reasoning has crossed the 23-vs-11 boundary: the chat model was never evaluated on that language. Route by the narrower list when the pipeline spans both surfaces.
- **Scripts:** Sarvam does not enumerate scripts per language anywhere reachable. What *is* documented: `sarvam-105b` accepts native-script, romanized, and code-mixed input, and Saaras v3 has explicit `translit` and `codemix` output modes. Beyond that, script-level coverage is **not publicly documented as of 2026-09-08.**

### Context behavior

`sarvam-105b`: 128K context. `sarvam-105b-conversations`: 32K context. Re-served third-party models via `/v2/chat/completions` carry their own context windows (see Current models) — those are the third-party vendor's contract, not Sarvam's, and the Beta/not-tuned-for-Indian-languages caveat applies to all of them.

### Structured output path

**Documented**, via `response_format` with JSON Schema and `json_object` mode, on the chat completion endpoints.

### Deployment & residency

This is the load-bearing section for a Sarvam deployment decision.

- **Self-hosting is offered and documented**: subscribe to a Sarvam model package on **AWS Marketplace**, deploy as an **Amazon SageMaker endpoint in your own AWS account and VPC**. Available self-hosted (page read 2026-12-18): Saaras v3, Bulbul v3, Sarvam Vision (3B VLM) — **not** the flagship `sarvam-105b` chat model, and the page does not mention Saaras v4 or Bulbul v4, so the newer speech models are not confirmed self-hostable. No license key or proxy; entitlement via AWS Marketplace; pay instance hours.
- Documented guarantees on that self-hosted path: "Audio and documents are processed inside your own VPC. Nothing is sent to Sarvam"; endpoints deploy with **network isolation enabled** (no outbound internet from the model container); the endpoint runs in the same region and VPC as the application. The docs name BFSI, healthcare, and government data-residency needs as the motivation. Specific AWS regions are not enumerated.
- **Managed API hosting and compliance (vendor-stated on `www.sarvam.ai/trust-center`, read 2026-12-18):** the managed production environment runs on Microsoft Azure's Central India region; LLM inference runs on sovereign GPU infrastructure operated by Yotta and NxtGen; data is stored in India for Indian customers (India-only residency for Indian deployments, no cross-border movement unless the customer asks); ISO 27001:2022 (annual third-party audit) and a SOC 2 Type II report (Security, Availability, Confidentiality; shared under mutual NDA); fully air-gapped and single-tenant VPC/on-prem deployments offered, with production air-gapped deployments claimed but unnamed. These are vendor claims on a trust page, not API reference documentation; whether `api.sarvam.ai` routes only to those locations for non-Indian customers is not stated, and the hosting of re-served third-party models is not stated. Request the SOC 2 report under NDA before treating it as a compliance control.

### Known production failure modes

- Routing a request in a language covered by Saaras/Sarvam Vision/Translate (the 23-language list) into `sarvam-105b` chat reasoning, which only covers 11 — the request lands on a model never evaluated for that language, and the failure looks like poor reasoning quality rather than a routing bug.
- Assuming the managed API satisfies an India-data-residency compliance obligation without checking: the trust center states India residency for Indian customers but it is a vendor claim, and the hosting of re-served third-party models is unstated.
- Weights changing under a stable ID: `sarvam-105b` moved to the 1711 weights on 2026-11-22 with no ID change.
- Treating the third-party re-served models (GLM-5.2, Gemma 4, DeepSeek V4 Flash via `/v2/chat/completions`) as Indic-language-capable — the docs explicitly flag them as Beta and not tuned for Indian languages.
- Assuming `sarvam-105b` itself can be self-hosted because Saaras/Bulbul/Vision can — the documented self-host path does not cover the flagship chat model.

### Harness requirements

- Detect the target language against the 11-language chat list, not the 23-language speech/document list, before routing to `sarvam-105b` or `sarvam-105b-conversations`.
- Use `sarvam-105b-conversations` rather than the base chat model for voice-agent / real-time dialogue harnesses.
- If a strict data-residency or compliance obligation applies, prefer the AWS Marketplace / SageMaker self-hosted path (the only path with documented "nothing is sent to Sarvam" processing); using the managed API requires verifying the trust-center claims and the SOC 2 report under NDA.
- Re-evaluate on Sarvam changelog entries: `sarvam-105b` weights, `n` handling and voice-cloning defaults have all changed without ID changes.
- Do not assume tool/structured-output support extends to the ASR, TTS, translation, or OCR surfaces — those are documented separately and not as tool-callable chat endpoints.

### Retired / migration targets

- Bulbul V3 on Voice Agents: end-of-life 2026-11-30 (moved from 2026-11-10); replacement Bulbul V4. Bulbul v3 remains active on the API and is the API default.
- `kimi-k3`, `mimo-v2.6-flash`, `mimo-v2.6-pro` removed from Token Factory 2026-11-06 (`kimi-k3.1-pro` replaces `kimi-k3`).
- `with_timestamps` (Saaras v4) to be deprecated in favor of `timestamp_granularity`.
- `sarvam-m` (24B) — deprecated, no longer available via API; stated replacement `sarvam-105b`.
- Sarvam-30B — deprecated; stated replacement `sarvam-105b`.
- Saarika v2.5 (11-language ASR) — being phased out; stated replacement Saaras v3.

### Re-evaluate when

- The trust-center claims change, or Sarvam publishes API-level residency terms or the SOC 2 report.
- Saaras v4 / Bulbul v4 gain a documented self-hosted path.
- A self-hosted path is documented for `sarvam-105b` itself, changing the deployment options available under a residency constraint.
- The 11-vs-23 language asymmetry is reconciled (e.g. the chat model gains coverage for the additional 12 languages).

### Primary sources

- [Sarvam docs](https://docs.sarvam.ai/)
- [Models](https://docs.sarvam.ai/api/getting-started/models)
- [sarvam-105b reference](https://docs.sarvam.ai/api-reference-docs/models/sarvam-105b)
- [Chat completion overview](https://docs.sarvam.ai/api/api-guides-tutorials/chat-completion/overview)
- [Quickstart](https://docs.sarvam.ai/api/getting-started/quickstart)
- [Self-hosted introduction](https://docs.sarvam.ai/api/self-hosted/introduction)
- [Changelog](https://docs.sarvam.ai/api/getting-started/changelog)
- [Trust center](https://www.sarvam.ai/trust-center)

### Sourcing gap carried forward

The changelog page shows only the 20 most recent of 82 entries, so changes between 2026-09-08 and early November (before 2026-11-06) were not seen. The models page publishes API IDs for only `sarvam-105b` and `sarvam-105b-conversations`; other IDs above come from changelog entries. Reasoning-echo requirements and tool-calling parameters for `sarvam-105b` are not documented on the reference page read 2026-12-18, and its structured-output status was not re-read (carried over from 2026-09-08). Script coverage remains undocumented. The trust-center claims are vendor assertions and the SOC 2 report was not seen.
