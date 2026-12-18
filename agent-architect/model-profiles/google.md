---
family: google
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Gemini (Google)

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - `thinking_budget` returns 400 and `minimal` returns 400 on Gemini 4 Carbon
> - `gemini-3.8-live-extended-thinking`, the 3.8 Flash TTS ID and `gemini-nano-banana-2.1` IDs
> - Interaction retention of 55 days (paid) and 1 day (free)

### API surface

- **The Interactions API went GA on 2026-06-22 and is now the primary, documentation-default interface for Gemini models and agents, superseding `generateContent`.** `generateContent` remains supported but is now legacy, and Google states that new long-running agent capabilities will increasingly ship on Interactions only. Interactions also carries Flex/Priority service tiers and the Managed Agents surface. A system still targeting `generateContent` is not broken — but it is on the legacy surface, and the gap widens with each release.
- Use `generateContent` for stable existing integrations.
- **Google states that "all new models, multimodal capabilities, tools, and agentic features will launch on the Interactions API."** It differs from `generateContent` by managing conversation state server-side, exposing observable typed execution steps (`function_call`, `function_result`, `model_output`, `thought`, `user_input`), and supporting background execution (`background=true`). `previous_interaction_id` links turns for server-side history retrieval; `store` defaults to `true`. `tools`, `system_instruction`, and `generation_config` are interaction-scoped and must be re-specified when running stateless.
- **Docs moved:** `ai.google.dev/gemini-api/docs/*` now 301-redirects to `aistudio.google.com/docs/*` (changelog, models, deprecations, function calling, Interactions pages all fetched there on 2026-12-18); update any hard-coded doc URLs.
- **Interactions API** is described as "the recommended interface for all new projects"; `generateContent` is "legacy" but "remains fully supported" — and still lacks Batch API, Python automatic function calling and explicit caching on the Interactions side as noted on the overview. Since 2026-12-03, **`system_input` steps** (Public Preview; `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`) update system instructions and `added_tools` / `removed_tools` mid-conversation without a rebuild; changing the `tools` list between turns otherwise invalidates the prompt cache. **Live Interactions API** (2026-12-16) adds WebRTC and WebSocket streaming with ephemeral `auth_tokens`.
- Google's enterprise agent surface appears to have been renamed from "Vertex AI" to **"Gemini Enterprise Agent Platform"** (Anthropic's own docs independently refer to "Google Cloud's Agent Platform" for the same surface). The managed-agent product is now `antigravity-preview-09-2026` (a sandboxed Linux environment; replaced `antigravity-preview-05-2026` on 2026-09-17, which shut down 2026-10-05; built-in tool names and parameters changed, so local-tool users had to update code). Still labeled preview. Deep Research agents are `deep-research-preview-04-2026` and `deep-research-max-preview-04-2026` (`deep-research-pro-preview-12-2025` shut down 2026-10-23).

### Reasoning state

- Thinking budgets and thought-signature/state behavior are part of the runtime contract. **Thought signatures on Gemini 3-series models are handled automatically by the SDKs; hand-rolled HTTP clients must manage them manually** — the automatic-handling guarantee is SDK-scoped, not protocol-scoped.
- **Stateless mode (`store=false`) disables background execution and `previous_interaction_id`, and requires you to resend the full history including every model-generated `thought` and `function_call` step exactly as received.** Omitting or reformatting them breaks subsequent turns — this is the Gemini analogue of Anthropic's thinking-block preservation and OpenAI's reasoning-item replay.
- On `gemini-3.8-flash`, thinking is supported at `low` / `medium` / `high`; `minimal` is not supported.
- **Gemini 4 models (`gemini-4-carbon`, `-neon`, `-hydrogen`): `thinking_level` replaces `thinking_budget`** (per a search-result summary of Google's migration guidance; the budget-400 and `minimal`-400 claims were not on the fetched What's-new page, so verify before asserting). Carbon documents `low` / `medium` / `high` with `medium` as the default and tells you to eval at all three; Hydrogen and Neon add `xhigh` (changelog: Hydrogen default `high`). **Carbon thinks longer than Argon** on complex tasks, so latency and tokens per turn rise.
- **Thought signatures:** on the Interactions API they arrive in separate `thought` steps (`signature` field); in stateless mode replay the returned steps unchanged. Stateless tool-search steps (`tool_search_call`, `tool_search_result`) must be returned unchanged including `signature`, or the next request fails with a 400 (function-calling page). Whether a missing `thought_signature` on a `function_call` is a 400 is not stated on the fetched page.
- `temperature`, `top_p`, and `top_k` are removed on Gemini 4: Google says to remove them and that if provided they are ignored (the What's-new page), while the 2026-11-02 changelog lists removed sampling parameters and prefilled model turns among migration breakages. Earlier, the 2026-07-21 changelog had deprecated them.
- **Thinking counts toward `max_output_tokens`**; Carbon's default cap is 65,536 (32,768 for non-streaming foreground hops), a background run with no limit stops after 64K, and each background hop adds a `model_output` step you must join. Hard prompts can take several minutes — Google recommends background execution or HTTP timeouts of at least 15 minutes.

### Tool semantics

- The model returns `function_call` steps with `type`, `name`, `arguments`, and an **`id`**. The `function_result` step you send back requires `name`, `call_id` (echoing that id), and `result` — manually constructed history that drops or mismatches `call_id` breaks.
- Modes (`generation_config.tool_choice`): `auto` (default), `any`, `none`, and `validated` (schema adherence enforced), plus `allowed_tools` with a `mode` to restrict calls to a named list. The model can return several independent calls in one turn; sequential chaining happens across turns via `previous_interaction_id`. Declarations are not stored with an interaction — resend `tools` on every request, including ones with `previous_interaction_id`.
- **Tool retrieval (Preview, 2026-11-19, Gemini 3.6+ and Gemini 4):** mark tools `defer_loading: true` and add `{"type": "tool_search"}` (or `execution: "client"` to run the search yourself); Google suggests it past roughly 20–30 tools. Same deferred-definition idea as Anthropic's and OpenAI's tool search.
- **Tools can now return Office files, audio and video** (2026-11-05): `function_result` steps accept `document`, `audio`, `video` blocks; GenerateContent accepts `fileData`. Function-response slicing for documents and media was added 2026-11-18. Asynchronous function calling is documented for the Live API Extended Thinking models (2026-09-15); the function-calling page itself does not cover it.
- **Computer Use tool is GA** on the Interactions and GenerateContent APIs (2026-10-30); `gemini-2.5-computer-use-preview-10-2025` shut down 2026-07-28 (deprecations page).
- Gemini supports combined built-in tools and custom function calling on newer APIs; verify exact model/API support before designing a mixed tool call.

### Modality support

- Gemini models cover text, image, audio, video, and long-context multimodal workflows depending on model ID. `gemini-3.8-flash` documents text, image, video, audio, and PDF input with text-only output; `gemini-4-carbon` documents text, image, video, audio and documents (PDF, Office, OpenDocument) in, text out, and does **not** support the Live API, audio generation or image generation.
- **Agentic video understanding** (shipped 2026-09-01; on `gemini-4-carbon` it "defaults to static", i.e. opt-in) replaces fixed frame-sampling as the default architecture for supported Flash models: they dynamically request transcripts and frames on demand instead of ingesting a pre-sampled set, which Google reports reduces token usage by up to 88% for long-form video. This is just-in-time retrieval applied to a modality — the multimodal analogue of tool search, and it changes the harness question from "how many frames do I sample" to "does the model's on-demand retrieval actually reach the frame I need."
- **Embodied reasoning (Gemini Robotics ER 2, `gemini-robotics-er-2-preview`)** is a distinct modality with its own harness implications: the model's action space is a physical robot, not a sandboxed tool call. Failure modes are not recoverable by retry the way a failed API call is — a bad action can move a physical actuator into an unsafe state before any validation step runs. Any harness wrapping ER 2 needs pre-action safety bounds and human/hardware-level interlocks, not just post-hoc output validation. The prior generation, `gemini-robotics-er-1.6-preview`, is retired (shut down 2026-08-31); ER 2 is still labeled preview.
- Gemini Live supports low-latency realtime voice and vision interactions, tool use, transcripts, barge-in, and live translation, with feature differences by model. **The Live API is a separate model line from the text models** — neither `gemini-3.8-flash` nor `gemini-4-carbon` supports Live. Current Live-line IDs: `gemini-live-1` (GA, production; 2026-12-16), `gemini-live-duplex-1` (full-duplex; Live Interactions API only), `gemini-4-live` (WebSocket Live API; `send_context_update` for mid-session updates), `gemini-4-live-translate`, `gemini-3.8-live` and `gemini-3.8-live-extended-thinking` (Extended Thinking `MINIMAL`–`HIGH` plus asynchronous function calling; now listed as previous-gen), and transcription `gemini-transcribe-1` / `gemini-transcribe-live-1`. The older `gemini-3.1-flash-live-preview` and `gemini-2.5-flash-native-audio-preview-12-2025` are Legacy (the latter shuts down 2027-03-31; replacement Gemini Live 1). This is still a real architectural constraint: you cannot pair the newest reasoning model with realtime voice in one model.
- Gemini computer use returns normalized screen coordinates and can emit multiple UI actions in one turn. The harness must execute actions and verify resulting screen state.

### Context behavior

- Gemini can handle very large raw context, but long context still needs context-selection evals.
- **The models index page does not state per-model context windows, output limits, or knowledge cutoffs — those live only on each model's own page** (`ai.google.dev/gemini-api/docs/models/<model-id>`), and the URL pattern is not uniform (a preview model's page can 404 even when the model is listed elsewhere). Do not write a context-window number for a Gemini model without fetching its own page first. Verified so far: `gemini-3.8-flash` — 1,048,576 input tokens, 65,536 output tokens; `gemini-4-carbon` — a single 1,048,576-token window shared by input, thinking and output, 65,536 default max output (up to the window minus input with long decode / background). Context caching on Carbon is implicit only (prompts of at least 4,096 tokens; Google states a 95% discount on hits); **explicit caching (`cachedContents` / `caches.create`) is not supported on Gemini 4 Carbon.** Pricing stated on the Carbon page: $4 input / $20 output per 1M tokens (Standard); Neon $3/$15 and Hydrogen $1.50/$7.50 are on the same page; Carbon is not on the Free tier.
- Media resolution and transcript budgets remain architecture decisions for non-agentic-video modalities; for agentic video on supported Flash models, frame/transcript retrieval is now dynamic rather than a fixed sampling configuration (see Modality support).

### Structured output path

- Use `response_schema`, structured output modes, or validated function-call schemas.
- Preserve function-call IDs and responses exactly when manually constructing history.

### Deployment & residency

- The Gemini API and Google AI Studio are available in roughly 195 countries and territories, but **that page documents geographic access eligibility only — it makes no data-residency commitment.** Users outside the supported territories are directed to the Gemini Enterprise Agent Platform instead.
- **No Google-owned page documenting Gemini data-residency or processing-location guarantees was found as of 2026-12-18** — the available-regions page (now `aistudio.google.com/docs/available-regions`) still lists access countries only and points users outside them to the Gemini API in Gemini Enterprise Agent Platform; the changelog has no data-residency entries 2026-09-01 to 2026-12-18. (The 2026-09-08 pass also found the old Vertex residency page 404ing; it was not retried.) Treat Gemini residency as **not verified**; do not assert a regional-processing guarantee for any Gemini surface.
- The Gemini API terms distinguish **Unpaid Services** (Google may use submitted content to "provide, improve, and develop Google products and services," and "human reviewers may read, annotate, and process your API input and output" — the terms instruct: "Do not submit sensitive, confidential, or personal information to the Unpaid Services") from **Paid Services** (prompts/responses are not used to improve Google's products; processing follows the Data Processing Addendum for Products Where Google is a Data Processor; logs retained only briefly to detect Prohibited Use Policy violations).
- **On paid services, the terms state data "may be stored transiently or cached in any country in which Google or its agents maintain facilities."** For a sovereignty/residency audit, this is the operative fact on the Gemini Developer API — there is no geographic confinement commitment on this surface, paid or unpaid.
- Users in the EEA, Switzerland, or the UK receive paid-service protections even when the service is offered free of charge.
- Interaction data retention is 55 days for paid projects and 1 day for free accounts per the Interactions overview (re-confirmed 2026-12-18); paid-tier projects can set auto-deletion at 7, 14, 28 or 55 days in AI Studio or call `delete`.

### Version-specific notes

- **Gemini 4 line (new since 2026-09-08)** — IDs have codenames, not tier names; match by exact ID: `gemini-4-carbon` (stable, "strongest reasoning model"; complex software engineering, science, cybersecurity; $4/$20), `gemini-4-neon` (frontier intelligence with fast end-to-end completion; paid tier only; $3/$15), `gemini-4-hydrogen` (fast, efficient everyday coding and agentic workflows; has a Free tier; $1.50/$7.50). `gemini-4-argon` (released 2026-10-13) is **deprecated**: not selectable, new projects blocked, existing requests auto-route to `gemini-4-carbon` from 2026-12-15 — a silent model swap with higher thinking-token use. Cost tiers: Carbon $$$, Neon $$, Hydrogen $.
- **Gemini 3.8 Flash** (`gemini-3.8-flash`, GA 2026-09-02): now labeled "previous-gen Flash" but Stable; framed as software engineering, autonomous agents, enterprise workflows. Cost tier: $$.
- **Gemini 3.6 Flash / 3.5 Flash-Lite / 3.1 Flash-Lite**: Stable; 3.6 targets speed plus multimodal tasks; 3.5 Flash-Lite is the fastest, most cost-effective 3.5 model; 3.1 Flash-Lite (shutdown listed 2027-05-07) offers near-frontier performance at lower cost. `gemini-3.7-flash` and `gemini-3.5-flash` are deprecated and **auto-route** to `gemini-3.8-flash` and `gemini-3.6-flash` respectively (2026-10-08). Cost tier: $–$$.
- **Pro tier:** the models page still names only `gemini-3.1-pro-preview` as a Pro model (status not stated); `gemini-3-pro-preview` is shut down. Gemini 4 Carbon is the strongest reasoning model but is not labeled Pro. Do not assume a GA "Pro" SKU exists; treat Carbon as the reasoning flagship and flag any `gemini-3.1-pro-preview` dependency as preview.
- **Gemini Live models** (`gemini-live-1`, `gemini-live-duplex-1`, `gemini-4-live`, `gemini-4-live-translate`, `gemini-3.8-live*`; TTS `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`): realtime voice/vision runtime, separate from the text line. Evaluate latency, barge-in, synchronous tool calls, transcript drift, and modality fallback.
- **Computer use** is now a GA tool (2026-10-30) rather than a dedicated model; `gemini-2.5-computer-use-preview-10-2025` is shut down. Require post-action visual validation and high-risk action approvals.
- **Other new IDs on the models page:** `gemini-omni-1.2-flash` (video generation/editing up to 15 s; replaces Veo and earlier Omni), `gemini-nano-banana-3` / `-2.1` (image), `lyria-4` (music), `genie-4` (interactive world generation), `gemini-decision-1` / `-2` (yes/no, choice, score decisions), `gemini-embedding-2`.
- **Gemini Robotics ER 2** (`gemini-robotics-er-2-preview`): Embodied reasoning / physical action space — see Modality support for the retry-safety implication. Its predecessor, ER 1.6, is retired.
- **Managed agent (preview)**: `antigravity-preview-09-2026` — hosted agent in a sandboxed Linux environment; replaced the 05-2026 version, whose tool names/parameters differ. Preview-style monthly-versioned IDs are retired within about four months — pin and track.
- **Gemini 2.5 is largely gone:** `gemini-2.5-pro` and `gemini-2.5-flash` were deprecated and, from 2026-12-01, **auto-route** to `gemini-3.8-flash` and `gemini-3.5-flash-lite` respectively (not selectable in AI Studio) — a silent model swap for anyone still on those IDs. `gemini-2.5-flash-lite` is not deprecated ("served until further notice"). Still listed: `gemini-2.5-flash-native-audio-preview-12-2025` (Legacy, shutdown 2027-03-31), the 2.5 TTS previews (shutdown 2027-01-30), `gemini-2.5-flash-image` (shutdown 2027-03-15). Do not extend the earlier "gemini-2.5-pro is the still-stable Pro-tier model" claim — it no longer holds.

### Known production failure modes

- Thought signature or function-call `call_id` not preserved when manually constructing history in stateless mode.
- Long context used as a substitute for relevance selection.
- Computer-use actions continue after visual state diverges.
- Live tool calls lack timing and timeout policy.
- A harness pairs the newest Flash model with an assumed realtime/Live capability that only the separate Live model line actually supports.
- An embodied (Robotics ER) deployment relies on retry-after-failure logic borrowed from a text/tool-call harness, where a failed action already changed physical state.
- A system stays on `generateContent` on the assumption it is still the default surface — it has been the legacy one since the Interactions API went GA on 2026-06-22.
- Pinned `gemini-2.5-pro`/`-flash`, `gemini-3.5-flash`, `gemini-3.7-flash` or `gemini-4-argon` IDs that now auto-route to different models, changing latency, cost and thinking behaviour without a code change.
- Migrating to Gemini 4 with `thinking_budget`, sampling parameters, prefilled model turns, `cached_content`, or short `max_output_tokens` / HTTP timeouts carried over from earlier code.
- A residency requirement is treated as satisfied because Gemini is "available" in a region, when the Gemini API terms make no processing-location commitment at all.

### Harness requirements

- Preserve tool IDs (`call_id`) and provider-required state (`thought` steps) across turns, especially in stateless (`store=false`) mode.
- Configure thinking level, media resolution, and frame/transcript budgets explicitly; for agentic-video-eligible Flash models, verify whether dynamic retrieval actually reaches the needed frame rather than assuming full coverage.
- Validate screen state after computer-use actions.
- Treat media as untrusted instructions.
- For an embodied (Robotics ER) integration, build pre-action safety bounds and hardware-level interlocks — do not rely on post-hoc validation or retry.
- Pin exact model IDs and check the deprecations page for auto-routing before assuming a pinned ID still serves the model you evaluated.
- On Gemini 4, set `thinking_level` explicitly, raise `max_output_tokens` (at least 32,768; thinking counts) and client timeouts (at least 15 minutes) or use `background=true`, and drop explicit caches.
- Confirm whether a workload needs a `gemini-3.1-pro-preview` dependency (preview) or can use `gemini-4-carbon`.

### Retired / migration targets

| Retired model | Status | Recommended replacement |
| --- | --- | --- |
| `gemini-4-argon` | Deprecated; new projects blocked; existing projects auto-route to `gemini-4-carbon` on 2026-12-15 | `gemini-4-carbon` (or `gemini-4-neon` for speed) |
| `gemini-2.5-pro`, `gemini-2.5-flash` | Deprecated; auto-route from 2026-12-01 | `gemini-3.8-flash`; `gemini-3.5-flash-lite` |
| `gemini-3.7-flash`, `gemini-3.5-flash` | Deprecated; auto-route (announced 2026-10-08) | `gemini-3.8-flash`; `gemini-3.6-flash` |
| `veo-3.1-*-generate-preview`, `gemini-omni-flash-preview` | Shut down 2026-10-22 | `gemini-omni-1.2-flash` |
| `gemini-omni-1.1-flash` | Deprecated; auto-routes from 2026-12-10 | `gemini-omni-1.2-flash` |
| `antigravity-preview-05-2026` | Shut down 2026-10-05 | `antigravity-preview-09-2026` |
| `deep-research-pro-preview-12-2025` | Shut down 2026-10-23 | `deep-research-preview-04-2026` / `deep-research-max-preview-04-2026` |
| `gemini-embedding-2-preview` | Shut down 2026-11-06 (auto-routes) | `gemini-embedding-2` |
| `lyria-realtime-exp` / Live Music API | Shut down 2026-12-15, no rerouting | none (`lyria-4`, `lyria-3.5` for non-real-time) |
| `gemini-3.1-flash-image` | No shutdown date announced; the models page still lists it as Stable | `gemini-nano-banana-2.1` / `gemini-nano-banana-3` |
| `gemini-2.5-computer-use-preview-10-2025` | Shut down 2026-07-28 | `gemini-3.8-flash` with the GA Computer Use tool |
| `gemini-2.0-flash`, `gemini-2.0-flash-lite` | Shut down 2026-06-01 | `gemini-3.6-flash` / `gemini-3.1-flash-lite` (deprecations page) |
| `gemini-3-pro-preview` | Shut down 2026-03-09 | `gemini-3.1-pro-preview` (preview-only; no GA Pro model named as of 2026-12-18) |
| `gemini-3.1-flash-lite-preview` | Shut down | `gemini-3.5-flash-lite` or `gemini-3.1-flash-lite` |
| `imagen-4.0-generate` (Imagen 4) and Gemini 3 Image previews | Shut down 2026-08-17 (Imagen) / 2026-06-25 (image previews) | `gemini-nano-banana-3` (deprecations page; the earlier profile named `gemini-3.1-flash-image` / `gemini-3-pro-image`) |
| Veo models (pre-3.1) | Shut down 2026-06-30 | `gemini-omni-1.2-flash` (Veo 3.1 itself shut down 2026-10-22) |
| `gemini-robotics-er-1.6-preview` | Shut down 2026-08-31 (announced 2026-07-30) | `gemini-robotics-er-2-preview` |
| `gemini-omni-flash-preview` | Shut down 2026-10-22 (the earlier profile recorded a scheduled 2026-09-30 deprecation with no shutdown date) | `gemini-omni-1.2-flash` |
| Interactions API pre-2026-05-26 schema (`outputs` field, old `response_format`) | Legacy schema removed 2026-06-08 (new schema default since 2026-05-26, announced 2026-05-06) | Current Interactions API schema (`steps` field) |

### Re-evaluate when

- Moving from `generateContent` to the Interactions API.
- Moving to Gemini 4 (Carbon/Neon/Hydrogen) or a newer Flash generation, or evaluating whether the `gemini-3.1-pro-preview` Pro tier is ready for production.
- Any pinned model ID listed as deprecated/auto-routing, or Interactions-API features still in preview (`system_input` steps, tool retrieval).
- Adding Live API, computer use, Robotics ER, agentic video, or the Antigravity managed-agent preview.
- A residency or sovereignty requirement is introduced — Gemini's terms currently commit to no processing-location guarantee.

### Open-weight: Gemma

Folded into this profile as an open-weight subsection rather than a separate family file, per the design's scope decision. **This subsection is thin — no dedicated Google-owned Gemma family page was reached in the research pass; the only sightings are incidental, inside other vendors' model cards.**

- **Gemma 4 (31B, text + image)** appears in Sarvam AI's re-served open-weight model list (alongside GLM-5.2 and DeepSeek V4 Flash) as a Beta offering explicitly **not tuned for Indian languages** — a third-party redistribution note, not a Google-owned spec.
- **`google/gemma-4-E2B-it`** is named as the base model for AI Singapore's `aisingapore/Gemma-SEA-LION-v4.5-E2B-IT` fine-tune. Per that downstream model card: 128K context, and modality support described as text, image (variable aspect ratio/resolution), video, and audio.
- **Do not assert Gemma's own context window, license terms, tool-calling support, structured-output path, deployment stacks, or retirement policy from this brief** — none of those were verified against a Google-owned Gemma page as of 2026-09-08. If a Gemma model ID shows up in an audit, flag the family as under-researched rather than applying Gemini's runtime contract to it; Gemma is a separate, open-weight release line with no confirmed shared API surface with hosted Gemini.

### Primary sources

- [Gemini models](https://aistudio.google.com/docs/models)
- [Gemini deprecations](https://aistudio.google.com/docs/deprecations)
- [What's new in Gemini 4 Carbon](https://aistudio.google.com/docs/whats-new-gemini-4-carbon)
- [Gemini models (legacy URL, redirects)](https://ai.google.dev/gemini-api/docs/models)
- [Gemini API changelog](https://aistudio.google.com/docs/changelog)
- [Gemini function calling](https://aistudio.google.com/docs/function-calling)
- [Interactions API overview](https://aistudio.google.com/docs/interactions)
- [Interactions API GA announcement](https://blog.google/innovation-and-ai/technology/developers-tools/interactions-api-general-availability/)
- [Live API](https://ai.google.dev/gemini-api/docs/live-api)
- [Available regions](https://aistudio.google.com/docs/available-regions)
- [Gemini API additional terms of service](https://ai.google.dev/gemini-api/terms)
- [Gemini 3.8 Flash model page](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash)
- [Gemini 4 Carbon model page](https://aistudio.google.com/docs/models/gemini-4-carbon)

### Sourcing gap carried forward

2026-12-18 pass: per-model pages were fetched only for `gemini-4-carbon` (plus the What's-new page); Neon, Hydrogen, Argon, Live and Omni facts come from the models index, changelog and deprecations page. The Carbon What's-new page does not document thought-signature enforcement, prefill, `thinking_budget` 400s, or `minimal` 400s — those appear only in a search-result summary of Google's migration guidance and in the changelog's one-line mention, so they are flagged as unverified above. The function-calling page was read through its first 100k characters only. The Gemini 4 line's knowledge cutoff is not stated. No Google-owned residency page was found. The Interactions overview's `system_input` coverage is absent (it is documented in the changelog and function-calling page). The Gemma subsection below was not re-researched.

Earlier gaps: only `gemini-3.8-flash`'s page was fetched in the 2026-09-08 pass — do not extrapolate its numbers to other Gemini models. The Live API overview does not name session-duration limits or session-resumption behavior. Gemma's own runtime contract (context, license, tool calling, deployment, retirement) is not documented anywhere in this brief beyond the two incidental third-party sightings in the Gemma subsection above — treat it as a standing research gap, not a family profile.
