---
family: qwen
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Qwen

**Documentation caveat:** Alibaba's developer-facing surface is now **QwenCloud** (`www.qwencloud.com`, `docs.qwencloud.com`), fronting DashScope endpoints. `qwen.readthedocs.io` — a commonly cited source — is **stale**: it documents Qwen3 (2504) and Qwen3-2507 while the vendor's own HuggingFace org now ships **Qwen4** and Qwen3.8. It remains accurate for deployment-framework pages it covers but must not be used as the current-lineup source. QwenCloud also resells non-Qwen models (GLM, Kimi, DeepSeek), so its model list is not all first-party.

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - `qwen3.6-max-preview`, `qwen3-max-preview` and `qwen3-max` retired 2026-10-10 in favour of qwen3.7-max
> - qwen3.8-max `reasoning_effort` levels (`low`/`medium`/`xhigh`, default `xhigh`) and the error when both `reasoning_effort` and `thinking_budget` are set
> - The `qwen3.8-*` ID list, the `qwen3.8-2.4t-a95b` and other Hugging Face repos, and their licences
> - The strict structured-output model list, and that an unsupported model returns 200 without enforcement
> - qwen.readthedocs.io is stale
> - qwen4-max parallel tool calls are supported (model page) but the Codex guide says false

### Current models

**API model IDs (QwenCloud):** `qwen4-max` (flagship; the changelog shows it global in Singapore from 2026-12-07 and in US Virginia from 2026-11-20), `qwen4-35b-a3b` (open-source, added 2026-12-04), `qwen3.8-max`, `qwen3.8-max-0902`, `qwen3.8-flash`, `qwen3.7-max` (+ snapshots), `qwen3.7-plus`, `qwen3.7-flash`, `qwen3.6-plus`, `qwen3.6-flash`, `qwen3.8-27b`, `qwen3.8-2.4t-a95b`, `qwen3.8-omni-flash`. `qwen3.6-max-preview` was scheduled for 2026-10-10 retirement (see Retired). QwenCloud also resells non-Qwen models (for example DeepSeek V4.1-Flash and `deepseek-v4-pro-0813`, `glm-5.4`, `kimi-k3.1-pro`); their IDs here do not route to the other families' own profiles by prefix.

**Open weights (HF `Qwen` org):** `Qwen/Qwen4-35B-A3B` (+ `-FP8`; 35B total / 3B active MoE plus 20B n-gram embedding and 2B MTP parameters, vision encoder, text/image/video input, **1,048,576 native context, Apache-2.0**), `Qwen/Qwen3.8-2.4T-A95B` (+ `-FP8`), `Qwen/Qwen3.8-27B` (+ `-FP8`), `Qwen/Qwen3.8-Flash-Next` (+ `-FP8`), `Qwen/Qwen3.6-35B-A3B`, `Qwen/Qwen3.6-27B`, `Qwen/Qwen3.5-397B-A17B`, `Qwen/Qwen3.5-122B-A10B`, `Qwen/Qwen3.5-27B`. `Qwen/Qwen3.8-27B` is a vision-language model with native image and video understanding, context **262,144 native, extensible to 1,000,000**.

**`qwen4-max` (1M context; max input 991,808 non-thinking / 983,616 thinking; max output 131,072 non-thinking, up to 262,144 thinking plus answer) is hosted-only: the page does not say it is open-weight, and fine-tuning and model deployment are not supported.** Open Qwen4 weights are the 35B-A3B only, as of 2026-12-18.

**The Qwen3.8 hosted flagship is a superset of the open weight, not the same model:** "Qwen3.8-Max is the official version based on Qwen3.8-2.4T-A95B with more features, such as vision input & non-thinking support, 1M context length by default, official built-in tools." Do not assume feature parity when recommending "just self-host the open weight instead."

### API surface

- **OpenAI-compatible** at `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`, plus a Responses API and native DashScope.
- **Anthropic-compatible endpoints differ by billing plan** — pay-as-you-go `.../apps/anthropic`, Coding Plan `coding-intl.dashscope.aliyuncs.com/apps/anthropic`, Token Plan `token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic`. The vendor states plainly that mismatching key type to base URL is a common failure — verify plan-to-endpoint mapping during Discovery, not after a 401.
- Vendor-run tools available: function calling, web search, web extractor, code interpreter, image search, MCP server connection. `qwen4-max` also lists PDF understanding, explicit cache and CoT Summary.
- **Streaming:** the thinking guide states no streaming requirement for `qwen4-max` or the other Qwen3.8 models and recommends streaming generally to avoid timeouts; it remains required for Qwen3 open-source models and `qwen3.8-2.4t-a95b`.
- **Streaming is mandatory for some models**: Qwen3 open-source models and `qwen3.8-2.4t-a95b` require streaming; `qwen3.7-max`/`-plus`, `qwen3.6-plus`, `qwen3.5-plus`/`-flash`, and Qwen3.5 open-source models support non-streaming.

### Reasoning state

- **`qwen4-max` thinking contract (2026-12-18 docs):** thinking on by default; `reasoning_effort` default `high`, supported values `low`, `high`, `xhigh`; the page lists aliases `minimal`->`low`, `medium`->`high`, `max`->`xhigh`; it does not document `none`, so do not assume thinking can be disabled with `reasoning_effort` (use the documented non-thinking switch instead); `thinking_budget` default 131072; **`preserve_thinking` is on by default** (the reverse of the Qwen3.8 default below) and multi-turn tool workflows must keep prior assistant messages and their reasoning. Responses API uses `reasoning.effort`; Anthropic-style calls use `output_config.effort` (`medium`->high, `max`->xhigh). CoT Summary (encrypted historical reasoning) must be enabled on every turn and the returned encrypted content passed back unchanged; summaries or encrypted content can be absent. With thinking on, `max_tokens` must be in [1, 32768]; use `max_completion_tokens` (caps thinking plus answer) for longer.
- **`Qwen/Qwen4-35B-A3B` self-hosted:** `reasoning_effort` accepts `xhigh`/`high` (default)/`low`/`off`; `enable_thinking=False` equals `off`; `preserve_thinking` is on by default; both pass via `chat_template_kwargs`. Sampling: thinking temp 1.0 / top_p 0.95 / top_k 20; non-thinking temp 0.7 / top_p 0.80 / presence_penalty 1.5.
- **Four distinct, non-OpenAI-standard thinking knobs (Qwen3.8 and earlier)**, all passed via `extra_body` in the Python SDK: `enable_thinking` (bool, per-request toggle on hybrid models); `reasoning_effort` (levels vary by model — `qwen3.8-max` accepts `low`/`medium`/`xhigh`, default `xhigh`); `thinking_budget` (1–32768, console default 4000, Chat Completions/DashScope only, **not supported by the Responses API**); `preserve_thinking` (bool, see echo rule below). `qwen3.8-max` **errors** if `reasoning_effort` and `thinking_budget` are both set.
- **Reasoning-state echo rule is opt-in and only a quality warning, not a hard error** — the opposite failure mode from DeepSeek. Default is *not* to read `reasoning_content` back in multi-turn conversations; set `preserve_thinking: true` to append it. For tool-call flows the vendor is explicit: "Omitting it degrades accuracy" — but nothing errors, so a harness can run silently degraded for a long time before anyone notices.
- Reasoning surfaces as `reasoning_content` (Chat Completions/DashScope) or `reasoning_text` events (Responses API).
- **Prompt-level toggle**: with `enable_thinking: true`, `/no_think` skips thinking for one turn and `/think` restores it (last instruction wins) — supported only by open-source Qwen3 hybrid models and `qwen-plus-2025-04-28`, not the current flagship API models.
- **Thinking cannot be disabled on `Qwen3.8-2.4T-A95B`** — it is text-only and requires thinking mode for every interaction. `Qwen3.8-27B` is hybrid with thinking on by default, disabled via `chat_template_kwargs: {"enable_thinking": False}` when self-hosted.

### Tool semantics

- Function calling is template- and parser-sensitive; for self-hosted deployments the serving stack — not the base model — dominates whether tool calls parse correctly.
- **Self-hosted and cloud use different call shapes for the same feature, stated explicitly by the vendor**: self-hosted takes `extra_body={"chat_template_kwargs": {"enable_thinking": True, "preserve_thinking": True}}`; Qwen Cloud takes the same keys bare in `extra_body`, with no `chat_template_kwargs` wrapper. Code written against one silently no-ops against the other — no error, just a feature that stops applying.
- **`qwen4-max` parallel tool calls conflict across provider pages:** the model page says parallel tool calls are supported, while QwenCloud's own Codex guide sets `supports_parallel_tool_calls: false` in the model metadata. Test before relying on it.
- **Exact serving-stack parser flags are vendor-documented only for Qwen3.5/3.6.** Confirmed on the Qwen3.5 and Qwen3.6 model cards:

  ```
  vllm serve Qwen/Qwen3.6-35B-A3B --tensor-parallel-size 8 --max-model-len 262144 \
    --reasoning-parser qwen3 --enable-auto-tool-choice --tool-call-parser qwen3_coder

  python -m sglang.launch_server --model-path Qwen/Qwen3.6-35B-A3B --tp-size 8 \
    --context-length 262144 --reasoning-parser qwen3 --tool-call-parser qwen3_coder
  ```

  **The Qwen3.8 flagship card and, as of 2026-12-18, the `Qwen/Qwen4-35B-A3B` card carry no parser flags at all** (bare `vllm serve` / `sglang.launch_server`; the Qwen4 card defers to linked recipes) — just bare `vllm serve` / `sglang.launch_server` invocations linking out to third-party cookbooks. Do not carry `qwen3` / `qwen3_coder` forward onto Qwen3.8 as a guess: the parser name has already changed at least once across generations (the Qwen3-era `qwen.readthedocs.io` docs a different pair, `--tool-call-parser hermes --reasoning-parser deepseek_r1`), and a wrong guess produces malformed tool calls silently, not an error.

### Modality support

- `qwen4-max` and `Qwen/Qwen4-35B-A3B` take image and video input; `qwen3.8-omni-flash` and the `qwen-audio-3.1-*` family add audio/real-time speech on QwenCloud (separate IDs). Support varies by submodel; treat vision, audio, and coding support as exact-model-specific. `Qwen/Qwen3.8-27B` is the vision-language model in the current lineup (native image + video, Apache-2.0). `Qwen3.8-2.4T-A95B` is text-only. Qwen3-Omni produces no audio output when thinking is enabled.

### Context behavior

- `Qwen/Qwen4-35B-A3B` is 1,048,576 native; its card suggests capping reasoning at 262,144 and the final response at 131,072 for agentic tasks, and notes lower effort can raise total latency and tokens through weaker analysis and retries.
- `Qwen/Qwen3.8-27B` context is 262,144 native, extensible to 1,000,000 — **but 1M is not the self-hosted default.** Reaching it requires explicit YaRN overrides on both engines (`VLLM_ALLOW_LONG_MAX_MODEL_LEN=1` plus a `--hf-overrides` RoPE-scaling block on vLLM; `SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1` plus JSON model-override args on SGLang).
- For agentic tasks within the 1M context, the vendor's own recommendation caps reasoning at 262,144 tokens and the final response at 131,072.
- Long-context claims need deployment-level testing regardless — template/parser mismatch can dominate base-model quality more than the advertised window does.

### Structured output path

- **Qwen has a documented strict schema path.** `{"type": "json_object"}` does not strictly follow a schema and requires the word "JSON" in the prompt or the API errors. `{"type": "json_schema", "json_schema": {..., "strict": true}}` does strictly follow the schema but is limited to selected models. The structured-output guide now enumerates them: `qwen4-max`, the Qwen3.8-Max / Flash, Qwen3.7-Max / Plus / Flash series, and (reseller IDs) `deepseek-v4.1-flash*` and `deepseek-v4-pro`. **An unsupported model with `strict: true` still returns HTTP 200 with valid JSON but the schema is not enforced; multimodal (image/video/audio) input silently falls back to `json_object`; do not set `max_tokens`** (truncation yields invalid JSON). Not supported in the DashScope Java SDK. Caveat: models labeled non-thinking-mode accept `json_object` in thinking mode without erroring, but "structured output may not take effect" — a silent no-op, not a failure you'd catch from the response alone.

### Deployment & residency

- **Licenses have fragmented per repo — Apache-2.0 is no longer the family default.** `Qwen/Qwen4-35B-A3B` is Apache-2.0 (card). `Qwen/Qwen3.8-2.4T-A95B` ships under a bespoke "Qwen3.8-Max License"; `Qwen/Qwen3.8-Flash-Next` under "Qwen Community License 1.0"; `Qwen/Qwen3.5-397B-A17B` and `Qwen/Qwen3.8-27B` remain Apache-2.0. **Check the individual repo's license, never assume from the family name.**
- Vendor-named serving stacks: SGLang, vLLM, TokenSpeed ("compatible with vLLM, SGLang, TokenSpeed, etc."; recommended for production). See Tool semantics above for the generation-specific parser-flag gap — the Qwen3.8 and Qwen4 parser names are **not documented on the model cards as of 2026-12-18.**
- Recommended sampling for self-hosting: `temperature=1.0, top_p=0.95, top_k=20, min_p=0.0, presence_penalty=0.0, repetition_penalty=1.0`.
- **Residency (vendor-stated, thin but wider):** international endpoints route through `dashscope-intl.aliyuncs.com` and `ap-southeast-1` (Singapore). The changelog and `qwen4-max` page now list deployment scopes beyond Singapore/Beijing: Germany (Frankfurt), Hong Kong, Japan (Tokyo) and US (Virginia), varying per model (for example `qwen3.8-flash` EU + Hong Kong scope 2026-10-27; `qwen4-max` US Virginia 2026-11-20). Batch inference for `qwen4-max` is Beijing only. No data-retention or compliance-posture statement was re-read; this is a region choice, not a documented compliance guarantee. Check each model's own scope.

### Known production failure modes

- Tool calls fail because the serving stack's tokenizer, chat template, or tool-parser name differs from what was used in eval — worse on Qwen3.8 since the vendor no longer documents the parser flags at all.
- `preserve_thinking` left at its off-by-default setting in a multi-turn tool loop: no error, just steadily degraded accuracy.
- Code written against the self-hosted `chat_template_kwargs` wrapper silently no-ops when pointed at Qwen Cloud, and vice versa.
- `preserve_thinking` defaults differ by model (on for `qwen4-max`, `Qwen4-35B-A3B` and `qwen3.8-omni-flash`; off for most Qwen3.8): a harness ported between them changes context cost and accuracy with no error.
- Retired preview IDs keep answering: `qwen4-max-preview` (retired 2026-11-25) routes to `qwen4-max` and bills at the standard, not preview, rate.
- Assuming the open-weight model matches the hosted flagship's feature set (vision, non-thinking mode, 1M context, built-in tools) when the vendor states it does not.
- Requesting `json_object` structured output on a non-thinking-labeled model in thinking mode: no error, but the schema constraint silently does not apply.

### Harness requirements

- Add a startup validation fixture that sends one successful and one failed tool call through the **exact** serving stack and parser flags in use — do not validate against the base model alone.
- Treat `preserve_thinking` / thinking-echo configuration as a required, explicit setting in multi-turn tool loops, not a default to leave alone.
- Re-verify parser flag names whenever the deployed Qwen generation changes; never carry a parser name forward from one generation's model card to the next.
- Check the license of the specific repo being deployed, not the family's historical Apache-2.0 reputation.

### Retired / migration targets

QwenCloud's deprecation page (2026-12-18) now states stable models get at least 3 months' notice and preview models at least 14 days (the earlier 30-day snapshot figure was not re-confirmed); QPM/TPM throttle down from the notice date; after retirement, inference fails outright.

| `qwen4-max-preview` | Retired 2026-11-25 | `qwen4-max` (old ID routes there; standard rate) |
| `qwen3.8-max-preview` | Retired 2026-08-05 | `qwen3.8-max` (old ID routes in Token Plan) |
| Decision Model preview | 2026-12-14 | see QwenCloud notice |
| Selected legacy Qwen3.5 models | 2027-01-19 (new purchases closed 2026-11-18) | see QwenCloud notice |
| Selected legacy models | 2027-03-01 (new purchases closed 2026-12-30) | see QwenCloud notice |
| Retired/scheduled | Effective | Replacement |
| --- | --- | --- |
| `qwen3.6-max-preview`, `qwen3-max-preview`, `qwen3-max` | 2026-10-10 (now passed; calls fail) | `qwen3.7-max` |
| `qwen3-vl-flash` | 2026-10-10 | `qwen3.6-flash` |
| `qwen3-coder-plus` | 2026-10-10 | `qwen3.7-plus` |
| `qwen-turbo`, `qwen-vl-max`, `qwen-vl-plus`, `qwq-plus`, `qvq-max` | 2026-10-10 | latest Qwen3.6/Qwen3.7 series |
| `qwen-max-latest`, `qwen-max-2025-01-25`, `qwen-turbo-latest` and snapshots, `qwen-vl-max-latest` and snapshots, `qwen-vl-plus-latest` and snapshots, `qvq-max-latest`, `qvq-max-2025-03-25`, and open-source snapshots (`qwen2.5-vl-*`, `qwen2.5-*-instruct[-1m]`, `qwen3-0.6b/1.7b/4b`) | Retired 2026-05-13 | latest Qwen3.6 series |
| `codeqwen1.5-7b-chat` | 2026-10-10 | `qwen3.7-plus` |
| GTE-RERANK | Retired 2026-05-30 | — |

### Re-evaluate when

- Changing serving stack, tokenizer, chat template, tool parser, or thinking-mode configuration.
- Moving between self-hosted and Qwen Cloud for the same feature — the call shape for thinking/preserve-thinking is not portable as-is.
- Moving from Qwen3.8 to Qwen4 (`qwen4-max`, `Qwen4-35B-A3B`): effort levels, `preserve_thinking` default and parser flags all changed.
- Advancing to a new Qwen generation — parser flags and licenses are not stable across generations or even across repos in the same generation.
- Any config still targets a model in the Retired table above.

### Primary sources

- [QwenCloud](https://www.qwencloud.com/)
- [QwenCloud docs](https://docs.qwencloud.com/)
- [Model changelog](https://docs.qwencloud.com/changelog/models)
- [Model deprecation policy](https://docs.qwencloud.com/changelog/model-deprecation)
- [Thinking guide](https://docs.qwencloud.com/developer-guides/text-generation/thinking.md)
- [Structured output guide](https://docs.qwencloud.com/developer-guides/text-generation/structured-output.md)
- [Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Latest model: Qwen4-Max](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)
- [QwenCloud Codex guide](https://docs.qwencloud.com/developer-guides/clients-and-developer-tools/codex)
- [Qwen3.8-2.4T-A95B model card](https://huggingface.co/Qwen/Qwen3.8-2.4T-A95B)
- [Qwen3.8-27B model card](https://huggingface.co/Qwen/Qwen3.8-27B)
- [Qwen3.6-35B-A3B model card](https://huggingface.co/Qwen/Qwen3.6-35B-A3B)
- [Qwen HuggingFace org](https://huggingface.co/Qwen)

### Sourcing gap carried forward

Parser flag names for the Qwen3.8 and Qwen4 generations are not documented on the model cards as of 2026-12-18 — `--reasoning-parser qwen3` / `--tool-call-parser qwen3_coder` are confirmed only for Qwen3.5 and Qwen3.6. The 2026-10-10 legacy retirement table above was transcribed from an image on 2026-09-08 and not re-verified (the 2026-12-18 deprecation page links per-notice pages that were not opened). The strict-schema model list is now enumerated by the guide but is said to be growing. The Qwen4-Max CoT Summary guide ("Thinking summary and encryption") was not opened. The `qwen.ai` Qwen4 blog was not used. No vendor statement on data retention or compliance posture exists beyond region names.
