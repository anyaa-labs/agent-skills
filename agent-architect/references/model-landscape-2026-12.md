# Model Landscape — delta sweep, 2026-09-08 to 2026-12-18

> **Provenance:** On 2026-12-18, 20 model-family profiles were re-verified against
> provider-owned pages by three parallel passes (seven families, seven families, six
> families). Every family's `researched_date` was set to 2026-12-18; the depth of each
> re-check varies and each family section below lists what was *not* re-opened. **The family
> files under `model-profiles/` are the source of truth for model facts. This file records
> what changed since the 2026-09-08 pass and why, with the URL the pass logged for each
> change; it does not restate unchanged profile content.** Read it with
> `model-landscape-2026-09.md`; where the two differ on a dated fact, this file wins.
>
> **Tool caveat:** the passes read pages through a fetch tool that returns an extraction of
> each page, not raw text, so exact IDs, numbers and flags were transcribed from extractions;
> re-check them on the provider page before shipping them. The AWS Legacy lifecycle page is
> AWS-owned and is labelled as such where it is used for a non-AWS model. Where a source log
> gave an abbreviated path (`.../x`), the abbreviation is kept here rather than guessed at.
>
> **Companion files:** `agent-engineering-landscape-2026-12.md` (agent engineering sweep) and
> `model-training-2026-12.md` (training surfaces). Benchmark scores and pricing remain out of
> scope as in the 2026-09 file; prices appear below only where the pass logged one as part of
> a model-card change.

## Family changes

### anthropic.md

- **New models** (2026-11-09 unless noted): `fable-5-2` and `mythos-5-2` ($8/$40; fast mode
  $16/$80); `opus-5-5` (2026-09-22, $4/$20); `sonnet-5-5` (2026-09-28); `haiku-5-5`
  (2026-10-07); `fable-5-1` / `mythos-5-1` (2026-09-01).
  Sources: https://platform.claude.com/docs/en/about-claude/models/overview ;
  https://platform.claude.com/docs/en/release-notes/overview ; `.../models/fable-5-2/overview`
  (as logged).
- **Runtime changes.** Prefix check is a hard 400 on Fable/Mythos 5.2. Thinking blocks are
  bound to model and account, and are silently dropped on a model switch. `tool_choice`
  `any`/`tool` returns 400 on Fable 5.1/5.2, Mythos and Opus 5.5. Thinking disabled returns
  400 on Opus 5.5 and Fable 5.2 (Sonnet 5.5 uses `between_tools`). `computer_20251124`
  returns 400 except on Bedrock. Advisor pairing rule. API version `2026-10-21` removes
  `temperature` / `top_p` / `top_k`. Async tools (2026-12-09), message threads, compaction on
  demand, inline tools, self-hosted Managed Agents.
  Sources: `.../models/fable-5-2/whats-new-fable-5-2`, `.../models/opus-5-5/migration-guide`
  (as logged), and the release notes URL above.
- **Retirements.** Sonnet 4.5 retired 2026-11-30 (replacement `sonnet-5-5`). Opus 4.5
  deprecated 2026-11-23, retires 2027-01-22 (replacement `opus-5-5`). Opus 4.8 fast mode
  removed 2026-11-30. Haiku 4.5 still active.
  Source: https://platform.claude.com/docs/en/about-claude/model-deprecations
- **Residency and retention.** Covered Models now include Fable/Mythos 5.2; Enterprise
  Frontier Safeguards (EFS ZDR, beta, 2026-11-23); `inference_geo` unchanged (global/us;
  workspace geo us only); Google Cloud Anthropic-managed offering (2026-10-22).
  Sources: `.../manage-claude/api-and-data-retention`, `.../manage-claude/data-residency`
  (as logged, under platform.claude.com/docs/en).
- **Conflict recorded.** The profile replaced its 2026-08-31 "account creation date"
  thinking-rejection claim with the per-model prefix-check description (flagged in the
  profile text). The agent engineering sweep's Anthropic distillation theme still records a
  preserved-thinking rule for accounts created on or after 2026-08-31 from Anthropic's
  2026-10-12 distillation post. Both are recorded; see "Could not verify".
- **Not opened.** The Mythos 5.2 own page; the Sonnet 5.5 and Haiku 5.5 own pages; release
  notes after the first ~100k characters.

### openai.md

- **Models page now** (changelog 2026-12-11): `gpt-6.3-astra`, `gpt-6.2-sol`,
  `gpt-6.1-terra`, `gpt-6-luna`; `gpt-6-astra`, `gpt-6.2-astra`, `gpt-6.1-sol`, `gpt-6-sol`
  and `gpt-5.6-*` are still referenced. Naming drift flagged. The models page lists no
  GA/preview status.
  Sources: https://developers.openai.com/api/docs/models ;
  https://developers.openai.com/api/docs/changelog
- **Reasoning.** Per-model effort rules, `reasoning.mode` pro, `reasoning.context`,
  `input_transformations` removal reasons, `configuration_update` mid-conversation effort,
  persistent reasoning beta (2026-12-11).
  Source: https://developers.openai.com/api/docs/guides/reasoning
- **Residency.** Processing regions are now US, EU, AU, IN, JP, UAE (AU/IN/JP are
  `gpt-6-luna` only, with no hosted tools); CA/SG/KR/UK are storage-only; prefixed domains;
  EU service-tier restrictions. The previous profile said only US/EU/UAE.
  Source: https://developers.openai.com/api/docs/guides/data-residency
- **Retirements.** The `gpt-5` / `o3` generation shutdown of 2026-12-11 is now past.
  `gpt-4o` / `gpt-4.1` / `gpt-4o-mini` shut down 2027-01-14 (replacement `gpt-6-luna`).
  `gpt-5.1`, `gpt-5.3-codex`, `gpt-5.4-nano` 2027-04-01. `tts-1*` 2027-01-06. `gpt-image-2`
  2027-02-10. `gpt-realtime-2` / `gpt-live-1` 2027-06-01. Agent Builder 2026-11-30.
  Self-serve fine-tuning shut down 2026-12-15.
  Sources: https://developers.openai.com/api/docs/deprecations ; changelog URL above.
- **Agents SDK.** v0.26.2 / v0.27.0 security notes; the v1.0.0-alpha line changes defaults
  (Codex harness); v0.22 to v0.25 notes were not visible.
  Source: https://github.com/openai/openai-agents-python/releases
- **Not re-verified.** The `gpt-oss` subsection, mTLS GA, `gpt-audio-1.5`, the `tool_search`
  `gpt-5.4+` gate. Also fetched: https://developers.openai.com/api/docs/guides/your-data

### google.md

- **Docs moved** from `ai.google.dev/gemini-api/docs/*` to `aistudio.google.com/docs/*`
  (301). Sources were fetched at the new host.
- **New models.** `gemini-4-carbon` / `-neon` / `-hydrogen` (Nov 2026); `gemini-4-argon`
  (2026-10-13; deprecated, auto-routes to carbon on 2026-12-15); `gemini-3.8-flash` GA
  2026-09-02 (now "previous-gen"); the live line (`gemini-live-1`, `gemini-live-duplex-1`,
  `gemini-4-live`, `gemini-4-live-translate`, `gemini-3.8-live*`); `gemini-omni-1.2-flash`;
  `antigravity-preview-09-2026`; `nano-banana-3`; `lyria-4`; `genie-4`; `decision-1` /
  `decision-2`.
- **Behaviour.** `thinking_level` on Gemini 4 (low/med/high, carbon default medium;
  hydrogen/neon xhigh); sampling params removed or ignored; explicit caching removed on
  Carbon; thinking counts toward `max_output_tokens`; 15-minute timeouts; tool retrieval
  (preview); `system_input` steps (preview); Computer Use GA (2026-10-30).
- **Deprecations.** `gemini-2.5-pro` / `gemini-2.5-flash` auto-route effective 2026-12-01;
  `3.7-flash` and `3.5-flash` auto-route; Veo 3.1 and `gemini-omni-flash-preview` shut
  2026-10-22; `deep-research-pro` 2026-10-23; `gemini-embedding-2-preview` 2026-11-06;
  `lyria-realtime-exp` 2026-12-15; `gemini-2.5-computer-use` 2026-07-28.
- **Residency.** Still no Google-owned guarantee found. Interaction retention 55 days / 1 day
  re-confirmed.
- **Sources:** https://aistudio.google.com/docs/changelog ;
  https://aistudio.google.com/docs/models ; https://aistudio.google.com/docs/deprecations ;
  https://aistudio.google.com/docs/models/gemini-4-carbon ;
  https://aistudio.google.com/docs/function-calling ;
  https://aistudio.google.com/docs/interactions ;
  https://aistudio.google.com/docs/whats-new-gemini-4-carbon ;
  https://aistudio.google.com/docs/available-regions
- **Conflict recorded.** Thought-signature enforcement, prefill and thinking_budget-400
  behaviour were **not** on the fetched pages; they came from search summaries only and are
  flagged in the profile.
- **Not re-researched.** The Gemma subsection. (`/docs/interactions/interactions-overview`
  returned 404.)

### xai.md

- **Docs moved** from `docs.x.ai` to `docs.grok.com` (301). The API base is shown as
  `api.grok.com`; a search summary still cited `us.api.x.ai` (conflict recorded). Vendor
  naming is unstable (SpaceXAI / SpaceXSI).
- **New models.** `grok-4.7` (Sept 2026, 500K, $2/$6, US regional endpoint, fast variant
  Grok Build-only); `grok-voice-3.0` (`grok-voice-latest`); `grok-voice-transcribe-2.0`;
  `grok-imagine-image-2.0`; `grok-imagine-video-1.5(-lite)`.
- **Retirements.** `grok-build-0.1` EOL 2026-11-19 (hard failure, not a redirect);
  `grok-imagine-image-quality` / `-pro` to `grok-imagine-image-2.0-low` (2026-11-02);
  `grok-voice-transcribe-1.0` EOL 2026-10-02; `grok-voice-2.0` deprecated.
- **Residency.** US regional endpoint (`grok-4.7` / `4.6` only, +10%; Files, Collections and
  server-side tools outside the guarantee; no image or video).
- **New parameters.** `safety_identifier`, `guidelines` moderation array, `slow_down` 429,
  `reasoning.encrypted_content` always returned.
- **Sources:** https://docs.grok.com/developers/models ;
  https://docs.grok.com/developers/release-notes ;
  https://docs.grok.com/developers/grok-4-7 ;
  https://docs.grok.com/developers/advanced-api-usage/regions
- **Not re-fetched.** Reasoning, tools, structured-output, compaction, MCP, ZDR and voice
  pages (the release notes list no changes to them).

### meta.md

- **Docs moved** from `developer.meta.com` to `dev.meta.ai` (301). Muse is Meta's current
  line.
- **New open-weight releases.** Muse Spark Open (2026-10-15; 816B/42B; 1M
  context; Muse Model License; Hugging Face `meta-models/Muse-Spark-Open-816B-A42B`;
  `reasoning_effort` default xhigh; no documented tool-parser flags). Muse Glimmer
  (2026-08-10; 30B; Apache-2.0; Hugging Face `meta-models/Muse-Glimmer-30B`).
- **Hosted IDs** via the Meta Model API: `muse-wonder-1.0`, `muse-spark-1.1` / `1.2` / `1.3`,
  `muse-ember-1.0` / `1.1`.
- **Sources:** https://dev.meta.ai/ ; https://dev.meta.ai/products/meta-model-api/ ;
  https://research.meta.ai/blog/muse-spark-open ;
  https://research.meta.ai/blog/introducing-muse-glimmer-open-agentic-model ;
  https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B
- **Not re-verified.** The Llama sections are unchanged and flagged as not re-verified.
  Meta still states nothing on Llama maintenance.

### amazon-nova.md

- **New models.** Nova 2.5 Sonic (`amazon.nova-2-5-sonic`, 2026-10-05, 256K, in-region only in
  4 regions). Amazon Ergo-1.0 (`amazon.ergo-1.0`, 2026-12-01; open-weight 1.1T/55B
  MoE; Responses, ChatCompletions, Converse and Invoke on `bedrock-runtime`;
  structured outputs yes; US geo and global cross-region inference only; ZDR/ZOA on Bedrock;
  Hugging Face `Amazon-FMR/Ergo`).
- **Lifecycle.** Nova Premier and Sonic v1 (EOL 2026-09-14) cards are no longer listed;
  Canvas EOL has passed; the Reel card is still listed. A new lifecycle policy applies to
  models launched on or after 2026-09-07 (6-month or 45-day Legacy). Nova 2 Lite "EOL no
  sooner than 2026-12-02" has passed and the model is still Active.
- **Sources:** https://docs.aws.amazon.com/bedrock/latest/userguide/model-cards-amazon.html ;
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-5-sonic.html ;
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html ;
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-lite.html ;
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html ;
  https://docs.aws.amazon.com/nova/latest/nova2-userguide/what-is-nova-2.html
- **Not re-opened.** Extended thinking, tools, data-retention pages, the legacy lifecycle
  page, the Nova 1 cards.

### mistral.md

- **New.** Mistral 5 Flash / Nano (2026-12-17 preview; `mistral-5-flash`, `mistral-5-nano`;
  Ecosystem Open-Weight 5 license). Mistral Large 4 (`mistral-large-4-0`; 1M context;
  1.05T/52B; reasoning effort low/medium/high only from 2026-10-29). GLM 5.3 /
  5.3 Flash / 5.4 and DeepSeek V4.1 Flash 1017 on the platform. Voxtral 3 family. Managed
  Agents, Voice Agents and Workflows GA.
- **Deprecations.** Large 3 and Medium 3.5 (`mistral-medium-3-5`) deprecated 2026-10-31,
  retire 2027-04-30; Codestral 25.08 retired 2026-12-31; GLM 5.2 retires 2026-10-31; OCR 4.0
  and Leanstral 1.5 2026-09-30.
- **Conflicts recorded.** Mistral Large 4 is GA on its model page but "public preview
  2026-10-06" in the release notes. The Medium 3.5 ID is a third spelling
  (`mistral-medium-3-5`, from the deprecation table); the earlier two spellings are untested.
- **Sources:** https://docs.mistral.ai/models ;
  https://docs.mistral.ai/getting-started/changelog ;
  https://docs.mistral.ai/models/mistral-large-4-0 ; https://mistral.ai/news/mistral-5/
- **Not re-opened.** Function calling, ZDR, vLLM pages, the Large 3 card, the full
  deprecation table.

### deepseek.md

- **V4.1-Flash** launched 2026-09-10 as `deepseek-flash`. `deepseek-v4-flash` and
  `-vision-exp` are retired but still accepted, served by V4.1-Flash-1214.
  Sources: https://api-docs.deepseek.com/updates ;
  https://api-docs.deepseek.com/quick_start/pricing ;
  https://api-docs.deepseek.com/news/news260910/
- **Updates in place under the same ID.** 1017 (2026-10-17) and 1214 (2026-12-14; better
  agents, parallel tool calls, background computer use).
  Source: https://api-docs.deepseek.com/news/news261214/
- **2026-11-13.** Server-side web search and read-url tools, file input, OCR/ASR/TTS; a
  search/fetch billing change from 2026-11-18.
  Sources: updates and pricing pages above ; https://api-docs.deepseek.com/guides/search/
- **Tool and thinking contract.** Deferred tool loading (`v4-pro` ignores it):
  https://api-docs.deepseek.com/guides/tool_calls . `top_p` per-model rules and an effort
  mapping table: https://api-docs.deepseek.com/guides/thinking_mode
- **Hugging Face cards.** V4.1-Flash: MIT; vLLM and SGLang documented; `encoding.py` /
  `deepseek-recipe`. https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash and `-1214`.
- **Residency.** The privacy policy is now reachable: PRC storage, no fixed retention.
  https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html
- **Conflicts recorded.** `news260910` says `v4-pro` routes to Flash from 2026-09-14, while
  the changelog and pricing page say `v4-pro` continues. The two Hugging Face cards conflict
  on the Jinja chat template.
- **Not re-read.** The `anthropic_api` and `responses_api` pages (flagged in the profile).
  Also fetched: https://api-docs.deepseek.com/news/news260813/ and
  https://api-docs.deepseek.com/guides/json_mode

### qwen.md

- **Qwen4.** `qwen4-max` (hosted, 1M; preview retired 2026-11-25); open `Qwen/Qwen4-35B-A3B`
  (Apache-2.0, 1,048,576 context).
  Sources: https://docs.qwencloud.com/changelog/models ;
  https://docs.qwencloud.com/getting-started/latest-model ;
  https://huggingface.co/Qwen/Qwen4-35B-A3B
- **`qwen4-max` thinking contract**, including `preserve_thinking` default on, an effort
  ladder and a CoT summary: https://docs.qwencloud.com/developer-guides/text-generation/thinking.md
- **Strict `json_schema` model list** enumerated:
  https://docs.qwencloud.com/developer-guides/text-generation/structured-output.md
- **Deprecation page.** Policy wording and new dates 2026-12-14, 2027-01-19, 2027-03-01:
  https://docs.qwencloud.com/changelog/model-deprecation
- **Residency.** New scopes (Frankfurt, HK, Tokyo, US Virginia) from the changelog.
- **Conflict recorded.** Parallel tool calls: the model page and the Codex guide metadata
  (`false`) disagree. Codex guide:
  https://docs.qwencloud.com/clients-and-developer-tools/codex
- **Not verified.** Per-notice retirement targets, the CoT summary guide, Qwen4 parser flags.

### moonshot.md

- **New.** `kimi-k3.1-pro` and `kimi-k3.1-pro-highspeed`. K2.6 and K2.7-Code are deprecated
  for new users, with sunset in late Dec 2026.
  Sources: https://platform.kimi.ai/docs/models ;
  https://platform.kimi.ai/docs/api/models-overview ;
  https://platform.kimi.ai/docs/platform-changelog
- **Hugging Face Kimi-K3.1-Pro:** Gated DSA; "Kimi K3.1 Pro License" (text unread);
  `encoding_k3.py` present. https://huggingface.co/moonshotai/Kimi-K3.1-Pro
- **Privacy.** The policy updated 2026-11-25 no longer names Singapore.
  https://platform.kimi.ai/docs/agreement/userprivacy
- **Not verified.** The K3.1 license text, the release date, the highspeed context, the chat
  template. Also fetched: https://platform.kimi.ai/docs/guide/kimi-k3-quickstart

### zhipu.md

- **New.** `glm-5.4`, `glm-5.3-flashx`, `glm-5.3-flashx-legal`. The release-notes page is
  behind; no open-weight 5.4 repo was seen in the `zai-org` list.
  Sources: https://docs.z.ai/guides/llm/glm-5.4 ;
  https://docs.z.ai/guides/overview/pricing ;
  https://docs.z.ai/release-notes/new-released ; https://huggingface.co/zai-org
- **Contract.** `tool_choice` auto only; thinking rules reconfirmed.
  https://docs.z.ai/guides/capabilities/function-calling ;
  https://docs.z.ai/guides/capabilities/thinking
- **Privacy** policy updated 2026-12-05 with API retention wording.
  https://docs.z.ai/legal-agreement/privacy-policy
- **Gap.** The GLM-5.3 Hugging Face card gives no parser flags.
  https://huggingface.co/zai-org/GLM-5.3

### minimax.md

- **New.** `MiniMax-M4` (2026-12-03), `-M4-Highspeed`, US-hosted via `api-us.minimax.io`
  (ZDR default); `MiniMax-M3.1-Flash` (2026-10-19); M3 is now Legacy; no M2.x on the models
  page. M4 and M3.1: thinking cannot be disabled (400), an effort ladder, on-demand thinking.
  Sources: https://platform.minimax.io/docs/guides/models-intro ;
  https://platform.minimax.io/docs/release-notes/models ;
  https://platform.minimax.io/docs/guides/text-generation ;
  https://platform.minimax.io/docs/api-reference/text-openai-api
- **Hugging Face.** The M3.1-Flash card was read; the M3 card carries a "newer version"
  banner; the M4 repo returned 401, so its open-weight status is unconfirmed.
  https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash ;
  https://huggingface.co/MiniMaxAI/MiniMax-M3

### sarvam.md

- **New.** Saaras v4; Bulbul v4 Flash; Bulbul v3 EOL on Voice Agents 2026-11-30; `sarvam-105b`
  weights 1711 (2026-11-22); `n>1` returns 400; a new Token Factory list.
  Sources: https://docs.sarvam.ai/api/getting-started/models ;
  https://docs.sarvam.ai/changelog ;
  https://docs.sarvam.ai/api-reference-docs/models/sarvam-105b ;
  https://docs.sarvam.ai/api/self-hosted/introduction
- **Residency.** The trust center is now reachable: Azure Central India, Yotta/NxtGen, ISO
  27001, SOC 2 Type II, air-gapped. https://www.sarvam.ai/trust-center
- **Gap.** The changelog page showed only 20 of 82 entries.

### regional-other.md

- **Jais-3** (2026-11-12): 512K context, tool calling, `k2_horizon` parsers
  (`Jais-3-375B-A23B`, `Jais-3-32B`). https://huggingface.co/inception42 ;
  https://huggingface.co/inception42/Jais-3-375B-A23B ;
  https://huggingface.co/inception42/Jais-3-32B
- **SEA-LION v5** (Nov 2026): Qwen v5 docs MIT, 262K, `qwen3_coder` parser; rate limit
  unchanged. https://docs.sea-lion.ai/models/sea-lion-v5.md ;
  `.../qwen-sea-lion-v5.md` (as logged, under docs.sea-lion.ai/models) ;
  https://docs.sea-lion.ai/guides/inferencing/api.md . The Hugging Face card returned 401.
  https://huggingface.co/aisingapore
- **K2-Horizon** Uno-Plus adapters (`K2-Horizon-375B-A23B-Uno-Plus`).
  https://huggingface.co/IFM/K2-Horizon-375B-A23B-Uno-Plus
- **ALLaM** unchanged. https://huggingface.co/humain-ai
- **HyperCLOVA X.** DASH-002 now has function calling; no new models; SEED unchanged.
  https://guide.ncloud-docs.com/docs/en/clovastudio-model ;
  https://huggingface.co/naver-hyperclovax
- **Upstage.** Solar Mini 4 / 4.5, new deprecation dates.
  https://console.upstage.ai/docs/models/history.md ;
  https://www.upstage.ai/blog/en/solar-pro-4 ; https://huggingface.co/upstage .
  **Conflict recorded:** `solar-pro-4` versus `solar-pro4` ID spelling.

### cohere.md

- **New models.** `north-mini-code-1.0` (256K / 64K); `north-small-translate-1.0` (16K,
  open-weights MoE, non-commercial); `embed-v5.0-pro` / `fast` (128K); `rerank-v5.0-pro` /
  `fast` (32K, Context Focus); `parse-v5.1` (80 languages); `cohere-transcribe-2.0` / `-nano`
  (changelog: open-weight; report URL dated 2026-12-07).
  Sources: https://docs.cohere.com/docs/models ; https://docs.cohere.com/changelog ;
  https://docs.cohere.com/changelog/command-a-plus-05-2026 ;
  https://docs.cohere.com/docs/command-a-plus
- **Limits.** Max-output limits added per model (R tier 4K, Command A 8K, Reasoning 32K,
  Vision 8K); the stale "no input/output split" note for Command A+ was removed (the models
  page now shows 128k/64k).
- **Deprecation.** `parse-v5.0` deprecated, announced 2026-12-16, effective 2027-02-15
  (replacement `parse-v5.1`); no CVE or container fixes for 5.0 private containers after
  2026-12-16. https://docs.cohere.com/docs/deprecations
- **Structured outputs.** JSON mode is not supported in RAG mode; JSON nesting 5; a wider
  unsupported-schema list; `strict_tools` is experimental and every tool needs at least one
  required parameter. https://docs.cohere.com/docs/structured-outputs
- **Deployment.** Model Vault (US/EU/CA standard, Encrypted US only, ZDR default, EU
  watermarked text models; serves open models too). https://docs.cohere.com/docs/model-vault .
  The private-deployment model list is still undocumented:
  https://docs.cohere.com/docs/private-deployment-overview
- **Bedrock.** `cohere.command-r(-plus)-v1:0` EOL 2026-08-19, from the AWS Legacy lifecycle
  page (AWS-owned, labelled as such):
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html
- **Confirmed unchanged.** `tool_plan`, the tool-result document array, the thinking toggle
  and `token_budget`, the 200-field cap. Also fetched: https://docs.cohere.com/docs/reasoning ;
  https://docs.cohere.com/docs/tool-use-overview

### ai21.md

- **No contract change found.** The changelog's newest entry is 2025-12-01; the Hugging Face
  org's newest updates are Feb 2026; no Jamba Large 2; the API reference still says
  `max_tokens` 4096, stream incompatible with tools, `json_object` only.
  Sources: https://docs.ai21.com/changelog ; https://docs.ai21.com/reference/jamba-1-6-api-ref ;
  https://docs.ai21.com/docs/function-calling ; https://huggingface.co/ai21labs
- **Bedrock.** Jamba 1.5 EOL 2026-11-26 has passed, but the AWS Legacy page as fetched still
  listed it as scheduled, so removal is unconfirmed (stated as such). AI21's availability page
  still says Bedrock 1.6 is "coming soon" (stale against the EOL).
  https://docs.ai21.com/docs/model-availability-across-platforms
- **Licenses.** The foundation-models page no longer names licenses; the Large 1.7 Hugging
  Face card was re-opened (Jamba Open Model License). Mini 2 / 3B / Reasoning 3B Apache
  claims were not re-opened (carried).
  https://docs.ai21.com/docs/jamba-foundation-models ;
  https://huggingface.co/ai21labs/AI21-Jamba-Large-1.7
- **Gap dates left at 2026-09-08** for items not re-searched (caching, retention, text-only,
  reasoning-3B toggle, truncation). Low-change family; no new ID prefixes.

### ai2-olmo.md

- **No new Olmo model.** Olmo 3 / 3.1 are still latest; the 2026-12-10 blog "Training the next
  Olmo with Google Cloud TPUs" refers to an unreleased next Olmo.
- **Separate families noted in the detection note.** Olmicro (2026-11-30): five base models
  275M to 2.7B, 64K, no instruct, no license stated, not labelled Olmo. Molmo 3 (12-03),
  MolmoWeb 2 (12-02), DR Tulu 2 (12-01).
- **Providers.** A plain fetch of the `quick_start/apis` page returned content this time and
  the provider table matched exactly; the refresh warning was updated and no claim was
  downgraded. Cirrascale still shows `OLMo-2-0325-32B-Instruct`.
- **Function calling.** The Olmo 3 blog's own BFCL table undercuts "strong" function calling
  (7B Instruct 49.8 against Qwen3 8B 60.2); added to the profile. The Hugging Face card has no
  parser flag or context statement.
- **Sources:** https://allenai.org/olmo ; https://allenai.org/blog ;
  https://allenai.org/blog/olmicro ; https://allenai.org/blog/olmo3 ;
  https://docs.allenai.org/llms.txt ; https://docs.allenai.org/latest-releases ;
  https://docs.allenai.org/quick_start/apis ; https://huggingface.co/allenai ;
  https://huggingface.co/allenai/Olmo-3.1-32B-Instruct
- **Not re-opened.** Docs deployment guides, the vLLM tool-parser doc, `config.json`.

### falcon.md

- **New on the vendor page (tagged New).** Falcon-Emirati 7B (announced 2026-10-06, built on
  Falcon-H1-Arabic 7B, Falcon Chat only; no weights, license or context found), Falcon-ASR
  1.6B, Falcon-OCR-Arabic 270M.
  Sources: https://falconllm.tii.ae/falcon-models.html ;
  https://falconllm.tii.ae/tii-launches-falcon-emirati-alongside-new-arabic-ai-models-for-speech-and-visual-text-understanding.html ;
  https://huggingface.co/blog/tiiuae/falcon-emirati
- **Falcon-OCR.** Apache-2.0, 270M; OCR-1.5 released 2026-09-11; `torch>=2.5`;
  `trust_remote_code`; `MAX_MODEL_LEN` 16384 default. https://huggingface.co/tiiuae/Falcon-OCR
- **Falcon-H1R-7B.** Tool parser is `hermes` (vLLM only), reasoning parser `deepseek_r1`,
  `vllm>=0.11.0`. The 262144 figure is the vLLM default `max-model-len`, not a stated native
  context. License Falcon-LLM License reconfirmed. https://huggingface.co/tiiuae/Falcon-H1R-7B
- **Gaps.** The H1-Arabic card still returns 401 (only
  `tiiuae/Falcon-H1-Arabic-7B-Instruct` was tried). No Falcon-H2 or new text-generation model
  was found on the HF org (newest repo update Falcon-OCR, Oct 26). https://huggingface.co/tiiuae

### ibm-granite.md

- **No Granite 4.3 / 5 language model.** The 4.2 line is reconfirmed; the 30B was
  post-trained from Granite-4.1-30B-Base (2026-08-25).
  https://huggingface.co/ibm-granite/granite-4.2-30b
- **vLLM / SGLang.** `granite_thinking_parser` needs
  `--reasoning-parser-plugin ./granite_thinking_parser.py` and vLLM v0.20+; the built-in
  `nemotron_v3` parser works but formats worse; SGLang v0.5.18+; non-thinking
  `max_new_tokens` 2048.
- **Docs.** The IBM docs site states it is no longer updated, so model cards are
  authoritative. https://www.ibm.com/granite/docs/models/granite4-2 ;
  https://www.ibm.com/granite ; https://huggingface.co/ibm-granite
- **Granite Switch 4.1 30B / 8B.** Adapters via `chat_template_kwargs` `adapter_name`,
  `granite-switch>=0.1.2`; `/v1/systemone` needs vLLM 0.32; tool calling undocumented.
  https://huggingface.co/ibm-granite/granite-switch-4.1-30b . `granite-switch-4.2-preview`,
  `granitelib-core-r1.0` and `granite-vision-5.0-4b` exist by name only; the ibm.com/granite
  hero alt text mentions "Granite 5.0" (not a confirmed release).
- No new ID prefixes (`granite-*`, `ibm-granite/*` cover it).

### nvidia-nemotron.md

- **New.** Nemotron 3.5 Super VL 120B-A12B (released 2026-10-15 per its card, early access in
  the catalog; OpenMDW-1.1; `trust_remote_code`; text/image/video in; 1M; flags
  `qwen3_coder` + `nemotron_v3` / `nemotron_3` (SGLang) / `nemotron-v3` (TRT-LLM)).
  Nemotron 3.5 Decision 8B (not a chat model: `/v1/decisions` and `/v1/systemone` only, no
  chat or responses; 128K reject-not-truncate; OpenMDW-1.1). Nemotron 3.5 Bolt E4B (catalog
  entry only). Lightning NVFP4 details (float16 mamba cache on H100 recipes,
  `force_nonempty_content` for coding agents). 3.5 Embed / Rerank / Parse / Transcribe as
  separate catalog models.
  Sources: https://developer.nvidia.com/nemotron ;
  https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16 ;
  https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16 ;
  https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4 ;
  https://build.nvidia.com/models
- **Nemotron 4 Super** is expected early 2027 per an NVIDIA developer-forum post with no
  specs: flagged, not asserted. (`forums.developer.nvidia.com/t/...390820` as logged.)
- **Deprecations.** The NIM EOL notices page (updated 2026-12-02): Nemotron 3 Nano NIM and
  Llama-3.3-Nemotron-Super-49B-v1.5 NIM deprecated, January 2027 (PB6), replacement
  Nemotron 3.5 Lightning or model-free NIM.
  https://docs.nvidia.com/ai-enterprise/lifecycle/latest/eol-notices.html
- **NIM 2.1.7:** vLLM 0.33.0, SGLang 0.5.23 (first 100K of 203K characters read).
  https://docs.nvidia.com/nim/large-language-models/latest/release-notes.html
- **Conflicts recorded.** NIM 2.1.7 release notes say 12 NIMs deprecated 2026-12-27 with EOS
  2027-01-17, while the EOL page does not say; both are recorded. The Mamba cache dtype
  conflict is extended (the Super VL SGLang recipe uses bfloat16 with stochastic rounding).
- **Not re-opened.** Ultra / Super / Nano cards, the Bolt card, the Ultra NIM day-0 guide.
- Routing: `nemotron-*` and `*nemotron*` already cover the 3.5 IDs; `nvidia/*` is fine.

## Routing-table changes

Every new API-ID prefix the three logs name. "Covered" and "not covered" are the logging
pass's reading of the *current* index routing patterns; the index file was not re-read
while assembling this file, so confirm against it before editing the routing table.

| Prefix or ID pattern | Family file | Log's reading |
| --- | --- | --- |
| `amazon.ergo-*`, `us.amazon.ergo-*`, `global.amazon.ergo-*` | amazon-nova.md (or a note) | Current `amazon.nova-*` patterns miss them |
| `muse-*`, `meta-models/*` | meta.md | `llama-*` patterns miss them |
| `mistral-5-*`, `mistral-large-4*` | mistral.md | Covered by `mistral-*` |
| `voxtral-*`, `labs-*` | mistral.md | Named as needed |
| `zai-glm-*` (Mistral-hosted GLM) | mistral.md | `glm-*` currently routes to zhipu |
| `gemini-4-*`, `gemini-live-*`, `gemini-omni-*`, `gemini-nano-banana-*`, `gemini-transcribe-*`, `gemini-decision-*` | google.md | Caught by `gemini-*` |
| `antigravity-*`, `deep-research-*`, `lyria-*`, `genie-*` | google.md | Not covered |
| `gpt-6.*-astra` / `-sol` / `-terra`, `gpt-live-*`, `gpt-image-*` | openai.md | Covered by `gpt-*` |
| `grok-4.7` | xai.md | Covered by `grok-4*` |
| `grok-voice-3.0`, `grok-voice-latest` | xai.md | Covered by `grok-voice-*`; docs and API host now `docs.grok.com` / `api.grok.com` |
| `claude-fable-5-2`, `claude-mythos-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` | anthropic.md | Covered by `claude-fable-*`, `claude-mythos-*`, `claude-*`; the `claude-opus-4-*` list in routing omits `claude-opus-5-*` but `claude-*` catches it |
| `deepseek-flash` | deepseek.md | Matches `deepseek-*` already |
| `qwen4-*` (e.g. `qwen4-max`) | qwen.md | Does not match `qwen3*`, `qwen-*` or `qwen_*`; needs `qwen4*` |
| `kimi-k3.1-*` | moonshot.md | Matches `kimi-*` |
| `glm-5.4` | zhipu.md | Matches `glm-*` |
| `MiniMax-M4*` | minimax.md | Matches `minimax-*` case-insensitively only |
| `saaras:*`, `bulbul:*`, `sarvam-105b` | sarvam.md | Only `sarvam-*` is routed; saaras and bulbul are not |
| `jais-3*` | regional-other.md | Matches `jais-*` |
| `inception42/*`, `IFM/*`, `aisingapore/*`, `naver-hyperclovax/*`, `upstage/*` | regional-other.md | Not routed |
| `solar-pro4*` | regional-other.md | `solar-*` is fine |
| `HCX-*` | regional-other.md | `hcx-*` case issue; not routed |
| `deepseek-v4.1-flash-1214`, `glm-5.4`, `kimi-k3.1-pro` (QwenCloud resale) | deepseek / zhipu / moonshot | QwenCloud resells these under such IDs |
| `deepseekv4.1-flash-*`, `qwen38-27b` (Sarvam re-serving) | deepseek / qwen | Sarvam re-serves them |
| `north-*`, `embed-v5*`, `rerank-v5*`, `parse-*`, `cohere-transcribe-*`, `tiny-aya-*`, `c4ai-aya-*` | cohere.md | The current table has only `command-r*` and `cohere.*`; `command-a-*` is also not covered by `command-r*`, so the log suggests adding `command-*` and `north-*` |
| (AI21, Granite) | ai21.md, ibm-granite.md | No new prefixes (`granite-*`, `ibm-granite/*` cover Granite) |
| `nemotron-*`, `*nemotron*`, `nvidia/*` | nvidia-nemotron.md | Already cover the 3.5 IDs |

## Inventory sweep

Missing-family candidates found by the `profiles-c` pass, for which no profile existed when
the pass ran and none was created by it. Status for every row: **profile being added in
0.10.0 where three provider pages could be opened; otherwise routed to the Unknown Model
Protocol.** This file does not claim that any specific candidate was added.

| Candidate | What the pass logged | Evidence URL | Evidence status |
| --- | --- | --- | --- |
| Tencent Hy3 | 295B-A21B MoE, Apache-2.0, 256K, vLLM `hy_v3` parsers; self-serve weights only; no profile mentions `tencent/hunyuan` | https://huggingface.co/tencent/Hy3 (official Tencent-Hunyuan HF repo) | Fetched |
| Xiaomi MiMo | MiMo-V2-Flash MIT open weights 2025-12-16; V2.5 / V2.6 per search; API platform; also listed as served by Cohere Model Vault; no profile mentions `mimo` | https://mimo.xiaomi.com/blog ; https://platform.xiaomimimo.com | Blog fetched; `platform.xiaomimimo.com` is named but is not in the fetched list |
| Liquid AI LFM2.5 | 24B-A2B, 2026-10-13, open-weight, 128K, tool-calling trained, Liquid Console API | https://www.liquid.ai/blog/lfm2-5-24b-a2b | Fetched |
| Baidu ERNIE 5.5 Flash Preview | API on Qianfan, 1M context, weights "soon" Apache-2.0; no profile mentions `ernie` or `baidu` | https://ernie.baidu.com/release/ernie-5-5-flash-preview/ | Not in the fetched list; from search |
| ByteDance Doubao Seed 2.x | Ark API, tool calling and structured output, 256K to 1024K; only a passing mention in `regional-other.md`, to be confirmed | https://www.volcengine.com/docs/82379/1593703 | Search snippet only; page not opened |
| Microsoft Phi | Mentioned only in the index; no new Phi generation found (nothing newer than the Phi-4 era); weak candidate | none | Search only |

## Could not verify

Unverified or conflicting items collected from the three logs. Where a profile carries the
item, it is flagged there too.

**Conflicts between pages or sources**
- Anthropic: the profile's per-model prefix-check description replaced the 2026-08-31
  "account creation date" thinking-rejection claim, while the agent engineering sweep still
  records an account-creation-date rule for preserved thinking from Anthropic's 2026-10-12
  distillation post. Not reconciled here.
- Anthropic: the profile lists `tool_choice` `any`/`tool` 400 for Fable 5.1/5.2, Mythos and
  Opus 5.5; the agent engineering sweep's release-notes reading also lists Sonnet 5.5. Confirm
  against the release notes.
- xAI: the API base is shown as `api.grok.com`, but a search summary still cited
  `us.api.x.ai`; the profile calls vendor naming unstable (SpaceXAI / SpaceXSI) while the
  agent engineering sweep says it does not claim a rebrand.
- Mistral: Large 4 is GA on the model page but public preview (2026-10-06) in the release
  notes. Medium 3.5 has three spellings across pages; the third is `mistral-medium-3-5`.
- DeepSeek: `news260910` says `v4-pro` routes to Flash from 2026-09-14; the changelog and
  pricing page say `v4-pro` continues. The two V4.1-Flash Hugging Face cards conflict on the
  Jinja template.
- Qwen: parallel tool calls conflict between the model page and the Codex guide metadata.
- Upstage: `solar-pro-4` versus `solar-pro4`.
- Nvidia: NIM 2.1.7 release notes (12 NIMs deprecated 2026-12-27, EOS 2027-01-17) versus the
  EOL notices page (silent on that date). The Mamba cache dtype conflict (fp32 versus float16
  versus bfloat16 with stochastic rounding) is extended, not resolved.
- AI21: Bedrock Jamba 1.5 EOL 2026-11-26 is past, but the AWS Legacy page as fetched still
  listed it as scheduled, and AI21's availability page still says Bedrock 1.6 "coming soon".

**Claims from search summaries only (not on a fetched page)**
- Google: thought-signature enforcement, prefill, thinking_budget 400.
- Nvidia: Nemotron 4 Super expected early 2027 (forum post, no specs).
- Falcon: nothing on Falcon-H2 found; Falcon-Emirati has no weights, license or context.
- IBM: "Granite 5.0" appears only as hero-image alt text.

**Not re-opened or not read**
- Anthropic: the Mythos 5.2 own page, Sonnet 5.5 and Haiku 5.5 own pages, release notes past
  the first ~100k characters.
- OpenAI: the `gpt-oss` subsection, mTLS GA, `gpt-audio-1.5`, the `tool_search` gate;
  Agents SDK v0.22 to v0.25 notes.
- Google: the Gemma subsection; any Google-owned residency guarantee (none found).
- xAI: reasoning, tools, structured-output, compaction, MCP, ZDR and voice pages.
- Meta: the Llama sections; Meta's statement on Llama maintenance (none).
- Amazon Nova: extended thinking, tools, data-retention pages, the legacy lifecycle page, the
  Nova 1 cards.
- Mistral: function calling, ZDR, vLLM pages, the Large 3 card, the full deprecation table.
- DeepSeek: the `anthropic_api` and `responses_api` pages.
- Qwen: per-notice retirement targets, the CoT summary guide, Qwen4 parser flags.
- Moonshot: the K3.1 license text, release date, highspeed context, chat template.
- Zhipu: parser flags on the GLM-5.3 card; open-weight status of 5.4.
- MiniMax: the M4 Hugging Face repo returned 401, so M4's open-weight status is unconfirmed.
- Sarvam: the changelog showed only 20 of 82 entries.
- Regional: the SEA-LION Hugging Face card returned 401; the Falcon-H1-Arabic card returned
  401.
- Cohere: the private-deployment model list is undocumented; `model-vault-supported-models`
  returned 404.
- AI21: Mini 2 / 3B / Reasoning 3B Apache claims, and gap dates left at 2026-09-08 for
  items not re-searched.
- Ai2: docs deployment guides, the vLLM tool-parser doc, `config.json`.
- Nvidia: Ultra / Super / Nano cards, the Bolt card, the Ultra NIM day-0 guide.

**Families that could not be verified:** none entirely; the partial coverage is the lists
above.

## Sources

URLs the three passes logged as fetched, grouped by pass. Paths the logs wrote in
abbreviated form are expanded only where the log's own list made the base unambiguous; the
rest are kept as logged in the family sections above.

**profiles-a (Anthropic, OpenAI, Google, xAI, Meta, Amazon Nova, Mistral)**
- https://platform.claude.com/docs/en/about-claude/models/overview
- https://platform.claude.com/docs/en/about-claude/model-deprecations
- https://platform.claude.com/docs/en/release-notes/overview
- https://developers.openai.com/api/docs/models
- https://developers.openai.com/api/docs/deprecations
- https://developers.openai.com/api/docs/changelog
- https://developers.openai.com/api/docs/guides/your-data
- https://developers.openai.com/api/docs/guides/reasoning
- https://developers.openai.com/api/docs/guides/data-residency
- https://github.com/openai/openai-agents-python/releases
- https://aistudio.google.com/docs/changelog
- https://aistudio.google.com/docs/models
- https://aistudio.google.com/docs/deprecations
- https://aistudio.google.com/docs/models/gemini-4-carbon
- https://aistudio.google.com/docs/function-calling
- https://aistudio.google.com/docs/interactions
- https://aistudio.google.com/docs/whats-new-gemini-4-carbon
- https://aistudio.google.com/docs/available-regions
- https://docs.grok.com/developers/models
- https://docs.grok.com/developers/release-notes
- https://docs.grok.com/developers/grok-4-7
- https://docs.grok.com/developers/advanced-api-usage/regions
- https://dev.meta.ai/
- https://dev.meta.ai/products/meta-model-api/
- https://research.meta.ai/blog/muse-spark-open
- https://research.meta.ai/blog/introducing-muse-glimmer-open-agentic-model
- https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-cards-amazon.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-5-sonic.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-lite.html
- https://docs.aws.amazon.com/nova/latest/nova2-userguide/what-is-nova-2.html
- https://docs.mistral.ai/models
- https://docs.mistral.ai/getting-started/changelog
- https://docs.mistral.ai/models/mistral-large-4-0
- https://mistral.ai/news/mistral-5/
- Also logged for the Anthropic family, base path not stated in the log: `.../models/fable-5-2/overview`, `.../models/fable-5-2/whats-new-fable-5-2`, `.../models/opus-5-5/migration-guide`, `.../manage-claude/api-and-data-retention`, `.../manage-claude/data-residency` (all under platform.claude.com/docs/en).

**profiles-b (DeepSeek, Qwen, Moonshot, Zhipu, MiniMax, Sarvam, regional)**
- https://api-docs.deepseek.com/updates
- https://api-docs.deepseek.com/quick_start/pricing
- https://api-docs.deepseek.com/news/news261214/
- https://api-docs.deepseek.com/news/news260910/
- https://api-docs.deepseek.com/news/news260813/
- https://api-docs.deepseek.com/guides/thinking_mode
- https://api-docs.deepseek.com/guides/search/
- https://api-docs.deepseek.com/guides/tool_calls
- https://api-docs.deepseek.com/guides/json_mode
- https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash
- https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html
- https://docs.qwencloud.com/changelog/models
- https://docs.qwencloud.com/changelog/model-deprecation
- https://docs.qwencloud.com/developer-guides/text-generation/thinking.md
- https://docs.qwencloud.com/developer-guides/text-generation/structured-output.md
- https://docs.qwencloud.com/getting-started/latest-model
- https://docs.qwencloud.com/clients-and-developer-tools/codex
- https://huggingface.co/Qwen/Qwen4-35B-A3B
- https://platform.kimi.ai/docs/platform-changelog
- https://platform.kimi.ai/docs/models
- https://platform.kimi.ai/docs/api/models-overview
- https://platform.kimi.ai/docs/guide/kimi-k3-quickstart
- https://platform.kimi.ai/docs/agreement/userprivacy
- https://huggingface.co/moonshotai/Kimi-K3.1-Pro
- https://docs.z.ai/release-notes/new-released
- https://docs.z.ai/guides/overview/pricing
- https://docs.z.ai/guides/llm/glm-5.4
- https://docs.z.ai/guides/capabilities/function-calling
- https://docs.z.ai/guides/capabilities/thinking
- https://docs.z.ai/legal-agreement/privacy-policy
- https://huggingface.co/zai-org/GLM-5.3
- https://platform.minimax.io/docs/release-notes/models
- https://platform.minimax.io/docs/guides/models-intro
- https://platform.minimax.io/docs/guides/text-generation
- https://platform.minimax.io/docs/api-reference/text-openai-api
- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash
- https://huggingface.co/MiniMaxAI/MiniMax-M3
- https://docs.sarvam.ai/api/getting-started/models
- https://docs.sarvam.ai/changelog
- https://docs.sarvam.ai/api/self-hosted/introduction
- https://docs.sarvam.ai/api-reference-docs/models/sarvam-105b
- https://www.sarvam.ai/trust-center
- https://huggingface.co/inception42/Jais-3-375B-A23B
- https://huggingface.co/inception42/Jais-3-32B
- https://huggingface.co/humain-ai
- https://huggingface.co/IFM/K2-Horizon-375B-A23B-Uno-Plus
- https://huggingface.co/aisingapore
- https://huggingface.co/naver-hyperclovax
- https://huggingface.co/upstage
- https://docs.sea-lion.ai/models/sea-lion-v5.md
- https://docs.sea-lion.ai/guides/inferencing/api.md
- https://guide.ncloud-docs.com/docs/en/clovastudio-model
- https://console.upstage.ai/docs/models/history.md
- https://www.upstage.ai/blog/en/solar-pro-4

**profiles-c (Cohere, AI21, Ai2, Falcon, IBM Granite, Nvidia, candidates)**
- https://docs.cohere.com/docs/models
- https://docs.cohere.com/docs/deprecations
- https://docs.cohere.com/changelog
- https://docs.cohere.com/changelog/command-a-plus-05-2026
- https://docs.cohere.com/docs/structured-outputs
- https://docs.cohere.com/docs/private-deployment-overview
- https://docs.cohere.com/docs/reasoning
- https://docs.cohere.com/docs/tool-use-overview
- https://docs.cohere.com/docs/command-a-plus
- https://docs.cohere.com/docs/model-vault
- https://docs.ai21.com/changelog
- https://docs.ai21.com/docs/jamba-foundation-models
- https://docs.ai21.com/reference/jamba-1-6-api-ref
- https://docs.ai21.com/docs/model-availability-across-platforms
- https://docs.ai21.com/docs/function-calling
- https://huggingface.co/ai21labs/AI21-Jamba-Large-1.7
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html
- https://falconllm.tii.ae/falcon-models.html
- https://huggingface.co/tiiuae/Falcon-H1R-7B
- https://huggingface.co/tiiuae/Falcon-OCR
- https://huggingface.co/blog/tiiuae/falcon-emirati
- https://huggingface.co/ibm-granite/granite-switch-4.1-30b
- https://huggingface.co/ibm-granite/granite-4.2-30b
- https://www.ibm.com/granite/docs/models/granite4-2
- https://allenai.org/olmo
- https://allenai.org/blog/olmicro
- https://allenai.org/blog/olmo3
- https://docs.allenai.org/latest-releases
- https://docs.allenai.org/quick_start/apis
- https://huggingface.co/allenai/Olmo-3.1-32B-Instruct
- https://developer.nvidia.com/nemotron
- https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16
- https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16
- https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4
- https://build.nvidia.com/models
- https://docs.nvidia.com/nim/large-language-models/latest/release-notes.html
- https://docs.nvidia.com/ai-enterprise/lifecycle/latest/eol-notices.html
- https://huggingface.co/tencent/Hy3
- https://mimo.xiaomi.com/blog
- https://www.liquid.ai/blog/lfm2-5-24b-a2b

**Also fetched (organisation index pages and secondary pages named in the logs)**
- https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214
- https://huggingface.co/Qwen
- https://huggingface.co/moonshotai
- https://huggingface.co/moonshotai/Kimi-K3.1-Pro/tree/main
- https://huggingface.co/MiniMaxAI
- https://huggingface.co/inception42
- https://huggingface.co/IFM
- https://huggingface.co/ai21labs
- https://huggingface.co/tiiuae
- https://huggingface.co/ibm-granite
- https://huggingface.co/allenai
- https://huggingface.co/nvidia
- https://www.ibm.com/granite
- https://allenai.org/blog
- https://docs.allenai.org/llms.txt
- https://falconllm.tii.ae/tii-launches-falcon-emirati-alongside-new-arabic-ai-models-for-speech-and-visual-text-understanding.html

**Logged as failed or not usable:** https://huggingface.co/MiniMaxAI/MiniMax-M4 (401), https://huggingface.co/aisingapore/Qwen-SEA-LION-v5-27B-IT (401), https://huggingface.co/tiiuae/Falcon-H1-Arabic-7B-Instruct (401), https://docs.cohere.com/docs/model-vault-supported-models (404).
