---
family: anthropic
access: api-only
scope: global
researched_date: 2026-12-18
---

# Claude (Anthropic)

> **Independent check, 2026-12-18.** A second pass re-opened this family's provider pages without being told what to expect. The claims below were not found on the pages it opened. They are not shown to be wrong, but treat each as unverified until confirmed on the provider's own documentation:
>
> - `tool_choice` `any`/`tool` returns 400 on Fable 5.1, Mythos 5.1 and Opus 5.5
> - `computer_20251124` returns 400 on Opus 5.5, and is not accepted on Claude API or Google Cloud for Sonnet 5.5
> - Opus 5 with `disabled` thinking plus `xhigh`/`max` returns 400; tool calls can leak as plain text/XML
> - Haiku 5.5 omits thinking text unless `display:"summarized"`; `budget_tokens`, sampling parameters and prefill can 400
> - Opus 5.5 `max_tokens` covers thinking, so start at 64k
> - Context-management defaults (100k / 150k triggers, 50k minimum), `clear_thinking_20251015` and `compact_20260112`
> - Web search/fetch `_20260209` dynamic filtering and `allowed_callers:["direct"]`
> - Progress updates via `display:"updates"` on Fable 5.1, Mythos 5.1 and Fable 5

### API surface

- Messages API remains the base surface; Claude Agent SDK, code execution, MCP, Skills, and advisor/executor patterns are separate harness decisions.
- Use advisor/executor split when a high-intelligence model should guide a cheaper or more stateful execution worker.
- **Claude Managed Agents** is a pre-built, configurable agent harness on Anthropic infrastructure — an alternative to hand-rolling an agent loop on the Messages API. Four concepts: Agent (model, system prompt, tools, MCP servers, skills), Environment (Anthropic cloud sandbox or a self-hosted sandbox), Session, Events. Built-in tools cover bash, file operations, web search/fetch with domain allow/blocklists, and MCP servers. Streams over SSE, supports mid-execution steering and interruption, supports scheduled (cron) deployments, and has built-in prompt caching and compaction. Requires the `managed-agents-2026-04-01` beta header. Client toolsets (computer/browser use) are not available as Managed Agents tools, and MCP tunnels / "dreaming" are a narrower research preview within the beta.
- Model capabilities are queryable at runtime through the Models API (`max_input_tokens`, `max_tokens`, `capabilities`). Since Q4 2026 `capabilities` also reports `thinking.types.disabled`, `thinking.types.between_tools`, `server_tools` (web search / code execution), `async_tools`, and a `line` field (e.g. `opus`) — read these instead of hard-coding per-model assumptions.
- **API version `2026-10-21`** (SDK majors released the same day, Apache 2.0) removes `temperature`, `top_p`, `top_k` for every model: they return a 400. Pin `anthropic-version` deliberately; the Plugins API went GA 2026-12-14 and now requires a valid `anthropic-version` header. Max request size on the first-party API is 128 MB (was 32 MB, raised 2026-10-28).
- **Async tools** (Messages API, 2026-12-09): a `tool_result` with `status: "running"` answers a slow tool call immediately; declare the `wait_20261101` tool and send the real result later. Gate on `capabilities.async_tools.supported` (a 400 otherwise); also rejected with HIPAA readiness enabled. Managed Agents has its own beta (`async_tools: {"type": "enabled"}`).
- **Message threads** (beta, `message-threads-2026-08-12`, 2026-11-02) keep the conversation server-side so later requests send only new messages; threads expire 5 minutes after the last request and are not ZDR-eligible.
- **Mid-conversation changes (beta):** tools can be added or removed in a `role: "system"` message (`inline-tools-2026-09-15`), and per-message effort and turn-scoped system messages exist as betas — the supported way to change instructions without breaking the thinking prefix check (see Reasoning state).
- **Self-hosted Managed Agents** launched 2026-11-12 (you run the service on your own infrastructure). In Managed Agents, `web_fetch` follows org domain restrictions and, under `limited` networking, `allowed_hosts` now also gates `web_search`/`web_fetch` (web_fetch only fetches URLs already seen in the session); on 2026-12-15 the Claude API began rejecting more calls from `limited`-network cloud sandboxes, such as calls using another organization's key.

### Reasoning state

- Two thinking modes. **Adaptive** (`thinking: {"type": "adaptive", "display": ...}`) lets the model decide when and how deeply to think, and is always on (cannot be disabled; `thinking: {"type": "disabled"}` and `budget_tokens` return a 400) on Claude Fable 5.2, Mythos 5.2, and Opus 5.5. Sonnet 5.5 and Haiku 5.5 are adaptive; per the Models API Sonnet 5.5 reports `thinking.types.disabled.supported: false` (send `thinking: {"type": "between_tools"}` at `high` effort or below to skip up-front thinking). Opus 5 and Sonnet 5 still accept `disabled`. Haiku 5.5 omits thinking text unless `thinking.display` is `"summarized"`. **Extended** (`thinking: {"type": "enabled", "budget_tokens": N}`) is the manual legacy mode; it is deprecated on Opus 4.6/Sonnet 4.6 and not accepted at all on later models.
- **Every thinking block carries a `signature` — an encrypted copy of the full reasoning. Pass the assistant message's thinking blocks back complete and unmodified when returning tool results; modified thinking blocks are rejected with a 400.** With `display: "omitted"` the visible `thinking` text is empty but the signature still carries continuity.
- **Prefix check (hard 400 on Fable 5.2 / Mythos 5.2).** Every thinking block is bound to the conversation prefix it was produced under — `system`, `tools`, and every earlier message. If anything before a thinking block changed (an edited, reordered or removed earlier message, changed tools or system prompt, a swapped advisor `model`), the request fails with a 400 (`The block is bound to a different conversation`). A harness that rebuilds history, trims context client-side, or changes tools mid-conversation will hard-fail. Keep `system` and `tools` constant, only append to `messages`, and echo each assistant turn exactly as returned; use mid-conversation system messages or compaction on demand to change things without an edit. The stopgap is the `thinking-binding-controls-2026-08-01` beta header with `thinking.block_binding.prefix_mismatch_behavior: "drop_block"` (dropped blocks are listed in `input_transformations`; it can raise output tokens). The 2026-09-08 profile described a rejection tied to API accounts created on or after 2026-08-31; the current Fable 5.2 pages describe it per model instead, so test per model rather than per account.
- **Thinking blocks are model- and account-bound.** Fable 5.2 / Mythos 5.2 blocks are read only by Fable 5.2 / Mythos 5.2 (and only in the producing or a linked account); on any other model — including Opus 5.5, Fable 5.1, and refusal-fallback targets — the API silently drops them (the request succeeds, dropped blocks are unbilled, reasoning is lost for those turns). Fable 5.1 / Mythos 5.1 blocks are preserved only for the producing model or a newer one; Sonnet 5.5 blocks are account-bound. A router or fallback that switches models mid-conversation therefore loses reasoning continuity without an error.
- You do not prune old thinking yourself: pass all blocks back and the API filters them, billing input tokens only for blocks actually shown. Override with the `clear_thinking_20251015` context-editing strategy (must be listed first when combined with other edits).
- **Toggling thinking mid-turn does not error** — the API silently disables thinking for that request or strips blocks that would produce an invalid turn. Check for the presence of `thinking` blocks in the response to confirm thinking actually ran; this is a silent-degradation failure mode worth naming in an audit.
- On Opus 5, `thinking: {"type": "disabled"}` combined with `xhigh`/`max` effort returns a 400. With thinking disabled, Opus 5 can occasionally emit tool calls as plain text or leak internal XML tags into visible output. On Opus 5.5, `max_tokens` covers thinking plus text and thinking is billed as output; workloads that previously ran without thinking need a larger `max_tokens` (start at 64k for `xhigh`/`max`) or a lower effort.
- Interleaved thinking is automatic on every adaptive-thinking model (no beta header) but only for tools used through the Messages API; Claude Haiku 4.5 does not support it.
- Fable 5.2, Fable 5.1, Mythos 5.1, and Fable 5 can emit *progress updates* — short user-facing status sentences arriving as their own signed `thinking` block immediately before the `tool_use` block they introduce (visible under `display: "updates"`).
- Forced tool use: manual extended thinking only supports `tool_choice` `auto`/`none`. **`tool_choice` types `any` and `tool` return a 400 on Fable 5.2, Mythos 5.2, Fable 5.1, Mythos 5.1, and Opus 5.5** — use `auto` plus `strict: true` tool use or structured outputs, and say in the prompt when the tool applies. A final assistant (prefill) turn is rejected on Opus 5.5 (as on Opus 4.6+) and can return 400 on Haiku 5.5. Fable 5.2 behaviors to test for: a prompt line asking for less thinking does not stop it thinking at `medium`+ effort; on long multistep tasks it can end a turn with a list of remaining work (more often at `low`/`medium`); long tool-call runs can pass with little user-facing text.

### Tool semantics

- `tool_choice` defaults to `auto`; `disable_parallel_tool_use: true` caps a turn at one call; `strict: true` on a custom tool guarantees schema conformance. Anthropic-provided tools include web search, web fetch, code execution, advisor, tool search, the MCP connector, memory, bash, text editor, computer use, and browser use — each with its own `type` string and, for client tools, an execution model your harness must implement.
- **Tool search tool** solves context bloat (a five-server MCP setup can burn ~55k tokens of definitions before any work starts; tool search typically cuts this by over 85%) and the accuracy drop Anthropic documents past 30–50 available tools. You still transmit every tool definition on every request — `defer_loading: true` controls what enters the context window, not what you send. At least one tool (normally tool search itself) must stay non-deferred, or the API returns a 400. Deferred tools are stripped from the system-prompt prefix before the cache key is computed, so deferring more tools does not invalidate the prompt cache — but a deferred tool cannot also carry `cache_control`. Regex search takes `re.search()` patterns (max 200 chars); BM25 takes natural language (max 500 chars); up to 10,000 deferred tools. Anthropic's own threshold: reach for tool search at 10+ tools, >10k tokens of definitions, or when aggregating multiple MCP servers.
- **Programmatic tool calling** lets Claude call your tools from inside the code execution sandbox instead of round-tripping through the model — useful for tool chains a harness would otherwise orchestrate manually. Requires `code_execution_20260120`+ and `allowed_callers: ["code_execution_20260120"]` on the callable tool; omitting `"direct"` forces code-only calling. Not supported on Claude Haiku 4.5, not ZDR-eligible, not available on Bedrock or Google Cloud, and on Microsoft Foundry requires a Hosted-on-Anthropic deployment.
- **Harness implication:** tool search and programmatic tool calling are loadout strategies, not just API features. An agent wired to a large MCP surface should be built to *discover* tools at call time — deferring definitions and searching by name/intent — rather than preloading every tool definition into every request. Preloading a large catalog is the default failure mode this pattern is meant to replace.
- **Computer use** is declared as the `computer_toolset_20260801` toolset; the earlier `computer_20251124` tool returns a 400 on Fable 5.2, Mythos 5.2, and Opus 5.5 on every platform except Amazon Bedrock (release notes also say it is not accepted on the Claude API or Google Cloud for Sonnet 5.5). **Advisor tool** (beta): the advisor must be at least as capable as the executor — a Fable 5.2 / Mythos 5.2 executor accepts only a Fable 5.2 / Mythos 5.2 advisor (others 400, Fable 5.1 included). Changing the advisor `model` is an edit to `tools` and trips the prefix check. A Fable 5.2 advisor returns its advice encrypted.
- **Refusals:** Fable/Mythos run safety classifiers — a declined request returns HTTP 200 with `stop_reason: "refusal"` and `stop_details`. Handle it explicitly; server-side `fallbacks: "default"` (beta) retries on a recommended model for some categories and none for others (e.g. `reasoning_extraction`). A fallback is a model switch, so thinking blocks are dropped (see Reasoning state).
- **Web search / web fetch** `_20260209`+ versions use dynamic filtering and are not Legacy-ZDR/EFS-eligible by default; set `"allowed_callers": ["direct"]` on the tool to turn it off.
- **Memory tool** (`memory_20250818`) is client-side: Claude requests file operations (`view`, `create`, `str_replace`, `insert`, `delete`, `rename`) against storage your application controls, under a `/memories` path prefix. The API auto-injects a memory-protocol system prompt when the tool is present. **Path-traversal protection is explicitly the developer's responsibility** — Anthropic's own docs name `/memories/../../secrets.env` as the attack to guard against. Treat this as a required check in any Memory Architecture review. **There is also no built-in expiration** — Anthropic's docs put memory file size, count, and lifetime entirely on the implementer, so a memory store with no explicit eviction policy grows without bound by design, not by oversight.
- **Context management**: `clear_tool_uses_20250919` (server-side clearing of oldest tool results, default trigger 100k input tokens), `clear_thinking_20251015`, and `compact_20260112` (server-side compaction, default trigger 150k input tokens, minimum 50k, returns a `compaction` block and drops prior content on subsequent requests), and **compaction on demand** (beta, `compact-2026-09-04`: a top-level `compaction` parameter returns a signed `compaction` block that replaces earlier messages — you choose when). Anthropic frames compaction on demand and mid-conversation tool changes as the way to keep history append-only for the Fable 5.2 prefix check; client-side trimming does not. SDK-side `tool_runner` compaction is deprecated in favor of server-side compaction.
- `temperature`, `top_p`, and `top_k` return a 400 when set to a non-default value on Claude 4.7+ models, and are removed for every model (always 400) in API version `2026-10-21`. Anthropic's stated replacement is prompting, not sampling controls.

### Modality support

- Current models (Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5) support text and image input, text output, multilingual output, vision, and tool use. **No audio or video input is claimed on the models-overview page** — do not assert it.
- Voice/realtime support is usually product-harness specific rather than a default Claude API surface.
- Client toolsets: bash, text editor, and computer/browser use (`computer_toolset_20260801`, `browser_toolset_20260801`) execute on your infrastructure, not Anthropic's.

### Context behavior

- Strong instruction adherence, but long context still suffers from distraction and context rot. Initializer prompts and fresh-context handoffs are preferred for long-running work.
- Current models (Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5) all carry a 1M-token context window and 128K max synchronous output; Haiku 4.5 and Opus 4.5 are 200K. Per the data-residency page Haiku 5.5 has higher prices for prompts over 100,000 tokens (see the long-context pricing page, not opened). 1M tokens is roughly 555k words on the tokenizer introduced with Opus 4.7; models before it fit about 750k words per 1M tokens — a real difference when estimating how much document text actually fits.
- On the Message Batches API, Opus 5.5, Opus 5, Sonnet 5.5, Sonnet 5, Haiku 5.5, Opus 4.8, Opus 4.7, Opus 4.6, and Sonnet 4.6 support up to 300k output tokens with the `output-300k-2026-03-24` beta header.

### Structured output path

- Use tool schemas, constrained output features where available, XML structure, and assistant prefill/template strategies.
- Every Claude model ID is a pinned snapshot, including the dateless IDs used from the 4.6 generation onward — pin deliberately and track the alias-to-snapshot mapping in your own config, since cross-platform IDs differ (Bedrock bedrock-mantle uses `anthropic.claude-opus-5-5`-style IDs and the legacy bedrock-runtime endpoint uses inference-profile IDs such as `global.anthropic.claude-fable-5-2` / `us.anthropic.claude-fable-5-2`; Claude Models on Google Cloud, Microsoft Foundry, and Claude Platform on AWS use the plain Claude API IDs, e.g. `claude-fable-5-2`).
- **Structured outputs / strict tool use** are the replacement for forced `tool_choice` and prefill on current models; they are ZDR-eligible (schema cached up to 24 hours) but are unavailable for Fable 5.2 / Mythos 5.2 in organizations with customer-managed encryption keys — there, omit `strict` and validate tool input in your own code.

### Deployment & residency

- Platforms: Claude API (`api.anthropic.com`), Claude Platform on AWS, Amazon Bedrock, Google Cloud (two offerings: Claude Models on Google Cloud Google-managed, and, since 2026-10-22, Anthropic-managed with IAM and Marketplace billing, where `inference_geo` applies), Microsoft Foundry.
- Amazon Bedrock offers **global endpoints (dynamic routing)** and **regional endpoints (guaranteed data routing)** for Claude Sonnet 4.5 and later; Google Cloud offers global, multi-region, and regional endpoints. Both partner platforms set their own lifecycle and retirement dates, which can differ from Anthropic's own.
- Data processor differs by surface: Anthropic is the data processor on the Claude API, Claude Platform on AWS, and Microsoft Foundry; the cloud provider is the data processor on Amazon Bedrock and Google Cloud's Agent Platform.
- Conversation content is not retained by default. **Exception: Claude Fable 5.2, Mythos 5.2, Fable 5.1, Mythos 5.1, Fable 5, and Mythos 5 are designated "Covered Models" requiring 30-day data retention — Legacy ZDR is not available for them unless expressly authorized by Anthropic.** Since 2026-11-23 **Enterprise Frontier Safeguards (EFS ZDR, beta)** lets eligible organizations use Covered Models with zero retention at Anthropic (encrypted Sealed Safety Data goes to a bucket in the customer's own cloud account; a 2026-11-24 data-controls API sets the Google Cloud buckets and KMS keys, and setting them requires Anthropic approval). EFS is not HIPAA-eligible and not covered by the BAA — do not send PHI to an EFS workspace — and under EFS the Batch API refuses new batches. A Legacy-ZDR org can alternatively enable 30-day retention per workspace (that setting then covers every model in the workspace). On the Claude API a request to a Covered Model (the docs' example is Claude Fable 5) from an organization whose retention configuration does not meet this bar returns a `400 invalid_request_error`. This is a hard constraint for regulated deployments considering the Fable/Mythos tier.
- Programmatic tool calling and Claude Managed Agents are explicitly **not ZDR-eligible**; Managed Agents is also not eligible for HIPAA BAA coverage, since it is stateful by design.
- Activity Feed data is retained 6 years. Local session transcripts (Claude Code, Cowork) are stored 6 years by default or per the org's custom retention period; remote session transcripts 6 years unless deleted.
- **Geographic controls are two independent settings, and the inference one defaults to unrestricted.** `inference_geo` is a per-request parameter on `POST /v1/messages`, valued `"global"` or `"us"`. **`"global"` is the default — inference may run in any geography unless the caller sets otherwise**, so a system with a residency obligation that never sets this parameter is not compliant by default. Workspace settings `allowed_inference_geos` (rejects out-of-list requests) and `default_inference_geo` (fallback when the request omits it) are configurable via Console or the Admin API under `data_residency`. Organizations that used the legacy global-routing opt-out were auto-migrated to `allowed_inference_geos: ["us"]` + `default_inference_geo: "us"`.
- **The response reports where inference actually ran: `usage.inference_geo`.** This makes residency assertable at runtime rather than merely configured — the same audit affordance as xAI's `x-zero-data-retention` header. A residency-sensitive harness should assert on it, not trust the request parameter it sent.
- **`inference_geo` is a Claude 4.6+ parameter. On Claude Opus 4.5, Sonnet 4.5, Haiku 4.5 and earlier it returns a 400.** A residency retrofit applied uniformly across a model fleet will break on any older pinned model.
- **`inference_geo` is not available through the OpenAI SDK compatibility endpoint**, and is not applicable on Amazon Bedrock or Google Cloud (there the endpoint URL or inference profile determines the region) or on Microsoft Foundry (which uses the *US Data Zone Standard* deployment type instead). **A harness that reaches Claude through the OpenAI-compatible shim therefore has no way to express a residency requirement at all** — that is an architecture consequence of the compatibility layer, not a configuration gap, and it is easy to miss because the shim otherwise works.
- **Workspace geo — data at rest and endpoint processing (image transcoding, code execution) — is fixed at workspace creation, cannot be changed afterwards, and currently offers only `"us"`.** A first-party deployment therefore *cannot* satisfy an EU (or any non-US) data-at-rest requirement today; that requires Bedrock or Google Cloud regional endpoints instead. Note the asymmetry: `inference_geo` constrains processing location, workspace geo constrains storage location, and a claim of "EU residency" that is true for one can be false for the other.
- Cost: US-only inference is **1.1x standard rates across every token category** (input, output, cache writes, cache reads) on the first-party API and Claude Platform on AWS, and the same multiplier applies to Azure US Data Zone Standard deployments and to Managed Agents whose config pins `inference_geo: "us"`. Under a Priority Tier commitment each US-pinned token draws down **1.1 tokens** of committed TPM. Rate limits are shared across geos.
- Managed Agents pins `inference_geo` at the agent's model configuration with per-session override at session create; unpinned agents follow the workspace default per request. With self-hosted sandboxes, tool execution and the sandbox filesystem stay on your infrastructure, but **attached memory-store contents remain stored by Anthropic and are copied into the sandbox per session** — a residency boundary that the sandbox choice alone does not close.
- Batch API supports a per-request `inference_geo`.
- Platform quirk: on Amazon Bedrock, server-side tool search is available only through the InvokeModel API, not the Converse API.

### Version-specific notes

- **Claude Opus 5.5** (`claude-opus-5-5`, released 2026-09-22): Anthropic's own recommended default for most workloads. Adaptive thinking always on and cannot be disabled; default effort `medium`; 1M context, 128K output; $4/$20 per MTok. Cost tier: $$$.
- **Claude Opus 5** (`claude-opus-5`): superseded by Opus 5.5 but active; accepts `thinking: disabled`; $5/$25. Cost tier: $$$$.
- **Claude Fable 5.2 / Mythos 5.2 (Mythos-class tier)** (`claude-fable-5-2`, `claude-mythos-5-2`, released 2026-11-09): Anthropic's recommendation is to reach for Fable 5.2 for demanding reasoning and long-horizon agentic work, or when Opus 5.5 at higher effort still falls short. 1M context, 128K output, default effort `high`, $8/$40 per MTok (cheaper than Fable 5.1's $10/$50); fast mode (`speed: "fast"`, no beta header) at $16/$80. Mythos 5.2 is the same model for organizations verified through Anthropic's verification programs (e.g. the Cyber Verification Program). Both are Covered Models (30-day retention). Cost tier: $$$$. Fable 5.1 / Mythos 5.1 (`claude-fable-5-1`, `claude-mythos-5-1`, $10/$50) remain active.
- **Mythos line documentation:** the models overview now lists `claude-mythos-5-2`, `-5-1` and `-5` with specs (1M context, 128K output, same prices as the matching Fable), marked limited availability. `claude-mythos-preview` is deprecated (since 2026-06-09, retirement date to be announced).
- **Claude Sonnet 5.5** (`claude-sonnet-5-5`, released 2026-09-28): strong default executor/orchestrator; 1M context, 128K output, default effort `high`, $2/$10. Does not accept `thinking: disabled` (use `between_tools`). Cost tier: $$. Claude Sonnet 5 (`claude-sonnet-5`) and Sonnet 4.6 remain active.
- **Claude Haiku 5.5** (`claude-haiku-5-5`, released 2026-10-07): routing, classification, extraction; 1M context, 128K output, adaptive thinking on by default (text omitted unless `display: "summarized"`), default effort `medium`, from $0.10/$0.50. `budget_tokens`, sampling parameters, and assistant prefill can return 400. Cost tier: $.
- **Claude Haiku 4.5** (`claude-haiku-4-5-20251001`): still active (retirement not sooner than 2026-10-15; the docs page gives no later date). Per the earlier profile it lacks `effort`, programmatic tool calling, and interleaved thinking; 200K context. Cost tier: $$.
- **Legacy but still available**: Fable 5, Mythos 5, Opus 4.8, Opus 4.7, Opus 4.6, Sonnet 4.6. Useful for cost/eval continuity, but plan a migration path. Opus 4.5 (`claude-opus-4-5-20251101`) is **deprecated, retiring 2027-01-22** (replacement `claude-opus-5-5`). Sonnet 4.5 is retired on Anthropic-operated platforms (see Retired). Fast mode for Opus 4.8 was removed 2026-11-30.

### Known production failure modes

- Harness assumes model context alone can carry a multi-hour task.
- Tool descriptions are treated as passive docs instead of model instructions.
- MCP server or Skill content enters the prompt without trust and loadout boundaries — including preloading every tool definition when tool search should have been used instead.
- Over-conservative abstention is overridden by aggressive retry loops.
- Thinking is silently disabled or stripped mid-turn (a 400 is not always returned) and the harness doesn't check for the absence of `thinking` blocks to detect it.
- Modified or dropped thinking `signature` blocks on tool-result round-trips, which the API rejects outright.
- Memory tool wired up without path-traversal checks on the `/memories` prefix.
- Memory store with no eviction or expiry policy, on the assumption the API ages entries out — it does not; size, count, and lifetime are the implementer's job.
- Invalidated thinking blocks replayed after client-side edits to earlier turns, on an account created on or after 2026-08-31 where that is rejected rather than silently tolerated.
- A ZDR-configured org routes traffic to a Covered Model (Fable/Mythos tier) and gets hard 400s instead of a planned degradation.
- Client-side history rewriting (trimming, reordering, system-prompt or tool edits) on Fable 5.2 / Mythos 5.2 hits the thinking prefix check and 400s; a router or refusal fallback that switches models silently loses reasoning continuity.
- Forced `tool_choice` (`any`/`tool`), `thinking: disabled`, `budget_tokens`, sampling parameters, or assistant prefill carried over from older code and returning 400 on current models.
- Refusals (`stop_reason: "refusal"` on HTTP 200) treated as successful completions.
- A turn ending early with a list of remaining work on long multistep tasks (documented for Fable 5.2, more at `low`/`medium` effort).

### Harness requirements

- Use XML or clearly delimited structure for Claude prompts.
- Build long-running work around initializer output, artifacts, and fresh-context handoffs.
- Keep tool loadouts small or searchable via the tool search tool; do not dump huge MCP catalogs into context by default.
- Respect abstention and escalate with evidence rather than forcing retries.
- Pass thinking blocks back unmodified on every tool-result round-trip; treat a missing `thinking` block in the response as a signal to re-check configuration, not an error to ignore.
- Confirm ZDR/data-retention posture against the Covered Models list before routing traffic to Fable or Mythos-tier models; decide between 30-day retention and EFS.
- Keep conversation history append-only on Fable 5.2 / Mythos 5.2 (constant `system` and `tools`, assistant turns echoed exactly); change instructions via mid-conversation system messages, not rebuilds.
- Handle `stop_reason: "refusal"` explicitly and decide the fallback model per category, accepting the thinking-block drop on a switch.

### Retired / migration targets

Retirement dates are for Anthropic-operated platforms only (Claude API, Claude Platform on AWS, Claude Models on Google Cloud Anthropic-managed, Microsoft Foundry); Bedrock and Google Cloud set their own lifecycle and retirement dates for the same model IDs.

| Retired model | Deprecated | Retired | Recommended replacement |
| --- | --- | --- | --- |
| `claude-sonnet-4-5-20250929` (and dateless `claude-sonnet-4-5`) | 2026-09-30 | 2026-11-30 (still deprecated on Amazon Bedrock bedrock-runtime) | `claude-sonnet-5-5` |
| `claude-opus-4-5-20251101` (and `claude-opus-4-5`) — deprecated, not yet retired | 2026-11-23 | 2027-01-22 | `claude-opus-5-5` |
| `claude-opus-4-1-20250805` | 2026-06-05 | 2026-08-05 | `claude-opus-4-8` |
| `claude-opus-4-20250514` | 2026-04-14 | 2026-06-15 | `claude-opus-4-8` |
| `claude-sonnet-4-20250514` | 2026-04-14 | 2026-06-15 | `claude-sonnet-5-5` |
| `claude-3-7-sonnet-20250219` | 2025-10-28 | 2026-02-19 | `claude-sonnet-5-5` |
| `claude-3-5-haiku-20241022` | 2025-12-19 | 2026-02-19 | `claude-haiku-4-5-20251001` |
| `claude-3-haiku-20240307` | 2026-02-19 | 2026-04-20 | `claude-haiku-4-5-20251001` |
| `claude-3-opus-20240229` | 2025-06-30 | 2026-01-05 | `claude-opus-4-8` |
| `claude-3-5-sonnet-20240620`, `claude-3-5-sonnet-20241022` | 2025-08-13 | 2025-10-28 | `claude-sonnet-5-5` |
| `claude-2.0`, `claude-2.1`, `claude-3-sonnet-20240229` | 2025-01-21 | 2025-07-21 | `claude-opus-4-8` / `claude-sonnet-5-5` |
| `claude-mythos-preview` | 2026-06-09 | to be announced | none listed on the current deprecations page (the earlier profile named `claude-mythos-5`) |

Lifecycle terms: Active → Legacy → Deprecated → Retired. Anthropic commits to at least **60 days' notice** before retiring a publicly released model, and publishes usage-audit instructions (Console → Usage → Export) for finding calls to a deprecated model — a concrete first step when an audit finds one of the IDs above in production config.

### Re-evaluate when

- Changing model generation or thinking effort.
- Moving tool surfaces into MCP/Skills/code execution, or introducing tool search / programmatic tool calling.
- Introducing Claude Managed Agents or an advisor/executor architecture.
- Adding long-running task harnesses or background execution.
- Editing earlier turns client-side in a thinking-enabled loop, switching models mid-conversation, or moving to Fable 5.2 / Mythos 5.2 (prefix check).
- Adopting API version `2026-10-21` (sampling parameters removed) or the new SDK majors.
- Adopting async tools, message threads, compaction on demand, or EFS.
- Opus 4.5's 2027-01-22 retirement approaching.
- Routing traffic to Fable- or Mythos-tier models under a ZDR or HIPAA-BAA requirement.

### Primary sources

- [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview)
- [Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Tool reference](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)
- [Tool search tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)
- [Programmatic tool calling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
- [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)
- [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)
- [Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)
- [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)
- [Data residency](https://platform.claude.com/docs/en/manage-claude/data-residency)
- [What's new in Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2)
- [Claude Opus 5.5 migration guide](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide)
- [Release notes](https://platform.claude.com/docs/en/release-notes/overview)

### Sourcing gap carried forward

Audio and video input for current Claude models remains unconfirmed — the models overview claims only text and image input. The Mythos 5.2 model page was not separately opened in the 2026-12-18 pass; Mythos facts above rest on the Fable 5.2 pages (which state Mythos 5.2 shares Fable 5.2's specifications and pricing) and the models overview and deprecations tables. The release-notes page was read only through its first ~100k characters (entries from 2026-09-01 onward). Sonnet 5.5 and Haiku 5.5 behavior comes from release-notes entries and the models overview, not their own model pages.
