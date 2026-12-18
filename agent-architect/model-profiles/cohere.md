---
family: cohere
access: open-weight
scope: global
researched_date: 2026-12-18
---

# Command (Cohere)

*(H1 checked against the refreshed content: the current lineup spans Command A+, Command A, Command R+, plus Embed/Rerank/Parse/Audio/Aya sub-families — broader than "Command R," so "Command (Cohere)" is the accurate umbrella title, not a rename.)*

### Current models

- **Command A+** (`command-a-plus-05-2026`) — flagship, released 2026-05-20. Cohere's first **MoE**: 25B active / 218B total. **128K input, 64K output.** Text + image input. **Apache-2.0.** Weights on Cohere's own HF org. Runs on 1×B200 or 2×H100 at W4A4. 48 languages including all official EU languages. Documented as the **last** model in the Command A family, unifying vision, reasoning, translation, and agentic capability.
- `command-a-03-2025` — 256K context, 8K max output, text; tool use / agents / RAG.
- `command-a-reasoning-08-2025` — 256K context, 32K max output; Cohere's first reasoning model.
- `command-a-vision-07-2025` — 128K context, 8K max output, text + images.
- `command-a-translate-08-2025` — 8K, translation across 23 languages.
- `command-r7b-12-2024`, `command-r-08-2024`, `command-r-plus-08-2024` — 128K context, **4K max output**, legacy tier (see Retired below for what's already gone).
- North: `north-mini-code-1.0` (256K context, 64K output) and `north-small-translate-1.0` (16K; the changelog describes it as an open-weights MoE translation model for non-commercial use, 50+ languages). New since the 2026-09-08 pass.
- Embed: `embed-v5.0-pro`, `embed-v5.0-fast` (128K, multimodal input, Matryoshka dimensions; new), `embed-v4.0` (128K, text + images + mixed), `embed-english-v3.0`, `embed-english-light-v3.0`, `embed-multilingual-v3.0`, `embed-multilingual-light-v3.0` (v3 models are 512 tokens).
- Rerank: `rerank-v5.0-pro`, `rerank-v5.0-fast` (32K; optional Context Focus returning the most relevant passages, calibrated scores; new), `rerank-v4.0-pro`, `rerank-v4.0-fast` (32K, now "previous generation"), `rerank-v3.5` (4K), `rerank-english-v3.0`, `rerank-multilingual-v3.0`.
- Parse: `parse-v5.1` (80 languages, drop-in for v5.0, roughly 4x throughput per the changelog; new) — `parse-v5.0` is deprecated (see Retired). Audio: `cohere-transcribe-2.0`, `cohere-transcribe-2.0-nano` (new; the changelog describes them as open-weight, with word-level timestamps, language detection and a `transcript_mode` option), `cohere-transcribe-03-2026`, `cohere-transcribe-arabic-07-2026`. Aya: `tiny-aya-global`, `tiny-aya-earth`, `tiny-aya-fire`, `tiny-aya-water`, `c4ai-aya-expanse-32b`, `c4ai-aya-vision-32b`.

### API surface

- **Tool use (Chat v2)**: request carries `model`, `messages`, and `tools` (JSON Schema with `name`, `description`, `parameters`). The response returns a **`tool_plan`** — the model's stated reflection on next steps — *alongside* `tool_calls` (`id`, `type: "function"`, `function.name`, `function.arguments` as a JSON string). **`tool_plan` is Cohere-specific and has no OpenAI analogue; harnesses ported from OpenAI silently drop it**, losing the model's stated reasoning about what it's about to do.
- Responses include fine-grained citations automatically, with sources, text spans, and tool-output references — a genuine differentiator worth using instead of building a separate citation layer.

### Reasoning state

- **Reasoning toggle**: `thinking={"type": "enabled"}` (default) / `{"type": "disabled"}`, with budget via `thinking={"token_budget": N}`. Cohere recommends leaving at least 1K tokens for the response and suggests 31K as an optimal budget. Reasoning returns as **content blocks** — `content.type == "thinking"` vs `content.type == "text"` — and streams as `event.delta.message.content.thinking` / `...content.text`. Documented against `command-a-reasoning-08-2025`; the Command A+ page also references enabling and disabling `thinking`.
- Do not assume hidden reasoning-state preservation beyond what the API explicitly returns as thinking content blocks.

### Tool semantics

- **Tool results have an unusual shape — a real porting hazard**: role `"tool"`, `tool_call_id`, and `content` as an **array of document objects** (`{type: "document", document: {data, id?}}`), not a plain string. Code that appends a plain string as tool-result content will not match the schema.
- **`strict_tools=True`** (Chat v2) enforces tool definitions and prevents hallucinated tool names and parameters. **Cap: 200 fields across all tools** — a real ceiling for a large tool loadout.

### Modality support

- Command A+ and Command A Vision add text + image input; Command A Translate is text-only across 23 languages. Treat other Command tiers as text/document-first unless the specific model's docs say otherwise. Embed/Rerank/Parse/Aya each have their own modality scope (see Current models).

### Context behavior

- Context varies by model: Command A+ is **128K input, 64K output** (the models table now carries the same split, 128k context / 64k max output). Command A / Command A Reasoning are 256K but cap output at **8K / 32K**; Command A Vision is 128K context / 8K output; the Command R tier is 128K context / **4K output** — budget output-heavy agent steps (plans, large diffs) accordingly.
- Good fit for cited RAG answers; use explicit document boundaries and source attribution, and lean on Cohere's automatic citations rather than building a separate attribution layer.

### Structured output path

- **`response_format` supports `{"type": "json_object"}` and full JSON Schema mode.** Top level must be an object; every object needs at least one required field. Supported on Command A+, Command A, Command R+ (08-2024 and standard), Command R (08-2024 and standard).
- **JSON mode requires an explicit prompt instruction — a concrete, vendor-documented production failure mode.** Cohere states the prompt "should always explicitly instruct the model to generate a JSON"; without it, the model **may produce an infinite character stream and exhaust the context length.** This is not a style suggestion, it's a documented failure mode with a real cost impact.
- JSON Schema mode supports only a **subset** of JSON Schema — `minLength`, `maxLength`, `minimum`, `maximum`, `minItems`, `maxItems`, regex tokens `^ $ ?= ?!`, `allOf`/`oneOf`/`not`, and string formats other than `date-time`/`uuid`/`date`/`time` are **unsupported**. Schema processing adds first-request latency, cached thereafter.
- **JSON mode (`json_object`) is documented as not supported in RAG mode** and allows nesting up to 5 levels; JSON Schema mode has no nesting limit. **`strict_tools` is marked experimental**, is Chat v2 only, and requires every tool to have at least one `required` parameter (tools with only optional parameters are unsupported).

### Deployment & residency

- Targets: **Cohere Platform, AWS Bedrock, AWS SageMaker, Microsoft Azure (serverless), Oracle Cloud Infrastructure, and Private Deployment.** SDKs in TypeScript, Python, Go, Java — support varies by platform (Go and Java on Bedrock/SageMaker are listed as "coming soon").
- **Private deployment** is the self-host path that matters for a residency constraint: on-premises or VPC (AWS/Azure/GCP/OCI). Containerized components typically on Kubernetes (not strictly required): API endpoints, model management/storage, a serving framework, and a fine-tuning framework. Cohere states **"the data never leaves your environment, and the model can be fully network-isolated"** — air-gapped operation is supported.
- Command A+ is explicitly positioned for **sovereign critical infrastructure**, with private deployment for enterprise and public-sector control. Among the Western open-weight-adjacent vendors in this pass, Cohere is the clearest "bring the model to the data" option for a Sovereignty & Residency review.
- **Model Vault (new in the evidence since 2026-09-08)** is a Cohere-managed inference environment on isolated, dedicated infrastructure that serves Cohere models plus open models (the page names DeepSeek, GLM, MiMo, Gemma, Nemotron, GPT-OSS, Phi, Qwen), with **Zero Data Retention on by default**. **Standard Vault runs in the US, EU and Canada; Encrypted Vault is US only (EU and Canada "coming soon")** and keeps prompts/responses invisible to Cohere and the cloud provider. **EU-hosted vaults serve only watermarked versions of supported text models.** Each vault type has its own supported-models list, which was not reached. This is the first region-level residency statement in Cohere's own docs.
- **Which specific models are available for private deployment is still not documented on the private-deployment overview page as of 2026-12-18** (the page only says "state-of-the-art language models"); the Command A+ page says enterprise customers can use private deployment and that open-source deployment is via Hugging Face.
- **Bedrock lifecycle (AWS-owned page, not Cohere's):** `cohere.command-r-v1:0` and `cohere.command-r-plus-v1:0` reached Bedrock EOL 2026-08-19 (Legacy 2026-02-19), so a Bedrock-routed Command R/R+ integration is already broken.

### Known production failure modes

- **Infinite generation loop / context exhaustion when JSON mode is requested without an explicit "generate JSON" instruction in the prompt** — vendor-documented, not a hypothetical.
- A harness ported from an OpenAI-shaped tool-calling contract silently drops `tool_plan`, losing the model's stated intent before acting.
- Tool-result content sent as a plain string instead of the required array-of-document-objects shape — a schema mismatch that an OpenAI-pattern harness will hit immediately.
- Exceeding the 200-field cap across all tools when `strict_tools=True` is set, or defining a tool whose parameters are all optional (unsupported under `strict_tools`).
- Sizing output for the Command R tier or Command A (4K / 8K max output) as if the 128K–256K context were usable for output.
- JSON Schema mode silently rejecting or ignoring schema constraints Cohere doesn't support (`minLength`, regex patterns, etc.).

### Harness requirements

- Always include an explicit "generate JSON" instruction alongside `response_format` JSON mode — do not rely on the parameter alone.
- Preserve and surface `tool_plan` in the harness rather than discarding it as an unrecognized field; it is where Cohere puts the model's stated next-step reasoning.
- Build tool-result formatting around the array-of-document-objects shape from the start rather than porting an OpenAI-shaped string-content assumption.
- Keep total tool-field count under 200 when using `strict_tools=True`.
- Leverage built-in citations instead of adding a separate citation-hallucination surface.
- For a residency-constrained deployment, confirm which specific model is actually available under Private Deployment before committing to Cohere as the residency answer — the overview page does not enumerate this.

### Retired / migration targets

- **Deprecated, announced 2026-12-16: `parse-v5.0`, effective 2027-02-15** → `parse-v5.1` (drop-in, same inputs and outputs). On the Cohere API the deprecation notice starts 2026-12-16; Microsoft Foundry shares the 2027-02-15 date; SageMaker no longer admits new subscribers (existing deployments supported 90 days); Model Vault new deployments use 5.1; **private deployments get no security (CVE) or container fixes for 5.0 containers after 2026-12-16**.
- **Retired 2026-04-04**: `embed-english-v2.0`, `embed-english-light-v2.0`, `embed-multilingual-v2.0`, `c4ai-aya-expanse-8b`, `c4ai-aya-vision-8b`. Replacements: `embed-english-v3.0` / `embed-multilingual-v3.0` / `embed-v4.0`; for chat, `command-r7b-12-2024`, `command-a-03-2025`, or `command-a-reasoning-08-2025`.
- **Deprecated 2025-09-15**: `command-r-03-2024` (alias `command-r`), `command-r-plus-04-2024` (alias `command-r-plus`), `command-light`, `command`, `summarize`. Replacements: `command-r-08-2024`, `command-r-plus-08-2024`, `command-a-03-2025`. Fine-tuning discontinued for `command-light`, `command`, `command-r`, `classify`, `rerank`.
- **Shut down 2025-04-30** (announced 2024-12-02): `rerank-english-v2.0`, `rerank-multilingual-v2.0` → `rerank-v3.5`.
- **2025-03-08**: fine-tuned Command-R-03-2024 models lost support; migrate to the Command-R-08-2024 base.
- **2025-01-31**: the Classify endpoint via default Embed models is no longer supported; requires fine-tuned Embed models.

### Re-evaluate when

- Changing structured-output mode, RAG/citation requirements, or tool-result formatting conventions.
- Porting a harness originally built against an OpenAI-shaped tool contract — check for `tool_plan` handling and tool-result content shape specifically.
- A residency requirement is in scope — confirm model availability under Private Deployment directly with Cohere rather than assuming from the overview page.
- Any model in the Retired table above is still referenced in config (including `parse-v5.0` before 2027-02-15).
- A residency requirement is in scope and the plan relies on Model Vault — confirm the specific model is in that vault type's supported-models list and the region (Encrypted Vault is US only today).

### Primary sources

- [Cohere models](https://docs.cohere.com/docs/models)
- [Deprecations](https://docs.cohere.com/docs/deprecations)
- [Tool use overview](https://docs.cohere.com/docs/tool-use-overview)
- [Structured outputs](https://docs.cohere.com/docs/structured-outputs)
- [Reasoning](https://docs.cohere.com/docs/reasoning)
- [Command A+](https://docs.cohere.com/docs/command-a-plus)
- [Cohere works everywhere](https://docs.cohere.com/docs/cohere-works-everywhere)
- [Private deployment overview](https://docs.cohere.com/docs/private-deployment-overview)
- [Command A+ changelog](https://docs.cohere.com/changelog/command-a-plus-05-2026)
- [Cohere changelog](https://docs.cohere.com/changelog)
- [Model Vault](https://docs.cohere.com/docs/model-vault)
- [Bedrock model lifecycle (Legacy), for Cohere Bedrock EOL dates](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html)

### Sourcing gap carried forward

Model availability for Private Deployment is undocumented on the pages fetched as of 2026-12-18; Model Vault's per-vault supported-models lists were not reached. The Cohere changelog carries no dates on most entries (only a `2026-12-07` fragment in the Transcribe 2 report URL), so release dates for Embed 5, Rerank 5, Parse 5.1, North and Transcribe 2 are not stated. The structured-outputs page now says JSON mode is not supported in RAG mode; JSON Schema mode's RAG behavior is not stated. The earlier (2026-06-14) claim that structured output and RAG/agentic mode are mutually incompatible remains unconfirmed and is not asserted. Reasoning docs still exemplify only `command-a-reasoning-08-2025`; the tool-use page's examples use `command-a-plus-05-2026`; the Command A+ page does not state context, tool-use specifics or structured-output behavior.
