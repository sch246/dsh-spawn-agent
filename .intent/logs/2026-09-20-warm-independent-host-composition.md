# Warm-independent Host composition

Date: 2026-09-20

The user selected official Harness `dsh-v0.1.6-alpha.2` at `ddefc45fbc7f8e46dd73185e68295696d1297887` as the Host baseline and excluded the warm-minimal changes from this candidate. The plugin therefore carries one self-contained, reversible Host patch for the required `tools.importFrom` and continuable composition APIs. The patch contains both `packages/core/tools` and `packages/subagent/subagent` changes and does not depend on an unpublished Host commit or another patch being installed first.

Tool import keeps the official `ToolDefinition` registry model. A scoped destination resolves an existing destination definition first, then the source scope's raw definitions, then live registry definitions. It resolves the complete request before registration, fails explicitly for an unknown name, applies destination restrictions to imported definitions, and executes through the destination child Agent. This candidate adds no source-id fields, prompt-source records, warm notes or warm markers.

Continuable creation captures an explicit preset selection and additional tool names in the durable child descriptor. Omission captures the parent's current preset. Fresh activation and cold resume reconstruct the same selection; missing presets and unavailable tools fail instead of substituting another composition. Released version-3 descriptors keep their parent-inheritance behavior, while the private version-4 layout is normalized into the current nested composition.

The user reconfirmed that model discovery is advisory. `spawn_agent` validates non-empty provider and model strings and forwards them. If the named provider is registered, a model id absent from local settings, advertised catalogs or `allowedRoutes` model entries must reach that provider's normal preparation or call path. Only an absent provider or structurally invalid request is rejected before provider dispatch. The official `list_subagent_models` tool and model catalogs are not creation allowlists, and this independent tool does not change the official deployment-authorization policy of `tool-subagent`.

The earlier same-date consumer log records the superseded integrated-Host candidate and remains historical evidence. It is not the installation map for this candidate.
