# DSH spawn-agent

Status: draft product map for independent selectable-model delegation retained while `super-injector` retires. Earlier records report an installed alpha.2 candidate; its current deployment and semantic acceptance are not established here.

## Product direction

Let a parent Agent start continuable children on caller-selected provider and model identifiers. Different calls may select different models and agent presets, while each child keeps its selected route, preset and tool adjustments for later continuation. Discovery tools may help choose identifiers but do not limit what the caller can attempt.

## Required capabilities and verification

- The plugin can be installed and removed through ordinary profile composition without `super-injector`.
- `spawn_agent` requires a self-contained child task, a short child label, and non-empty provider and model identifiers from the caller.
- `spawn_agent` accepts an optional `preset`; omission inherits the parent’s current preset. An explicit preset supplies the child’s prompt sections, skills and base tools. Task-specific role instructions belong in `prompt`; no separate persona argument is exposed.
- `addTools` supplements the chosen preset with named tools registered in the runtime, including tools absent from the parent’s visible catalog. It imports tool definitions with child execution identity, not the source preset’s prompt sections or event listeners. Existing child-preset tools keep their own definitions. Resolution prefers an existing child tool, then the parent’s raw definitions regardless of visibility restrictions, then other live registrations. The complete request resolves before any import; unknown names fail explicitly and leave the child unchanged. No parent-visible allowlist is imposed.
- `disableTools` removes named inherited or added capabilities from model visibility and execution; disabling wins when the same name is added. Child-owned lifecycle reporting remains available. Empty tool arrays mean no adjustment.
- The selected preset and tool adjustments survive continuation and cold resume. Missing presets or unavailable imported tools fail explicitly at reconstruction instead of substituting a different child composition.
- The plugin does not reject a model because it is absent from `list_subagent_models`, `list_models`, a local model catalog, local model settings or `allowedRoutes` model entries. Once the named provider is registered, it delegates provider/model interpretation to that provider’s normal preparation and call path.
- A successful call returns the child id accepted by the official continuable-subagent lifecycle. The parent can continue that child through the ordinary continuation tool.
- Multiple calls may select different provider/model pairs. Continuing one child retains that child's original pair and does not inherit a later call's selection.
- The caller receives ordinary lifecycle failure when admission, persistence, depth, shutdown, cancellation or child creation prevents a continuable child.
- Retiring `super-injector` does not remove or duplicate the capability.

Relevant verification uses the real composed profile to start at least two children on different routes, continue both, and inspect the provider/model actually used. It also attempts an identifier omitted from advisory discovery and distinguishes plugin acceptance from the adapter's later execution decision. Cover omitted and explicit presets, importing a parent-hidden tool, preserving an existing child tool, disabling an inherited tool, disable winning over add, ordinary continuation and cold resume. Unknown presets and unavailable imports must fail explicitly.

## Installation and maintenance map

The candidate target is official Harness `dsh-v0.1.6-alpha.2` plus this repository’s self-contained Host patch. `STATE.json.resources` records the exact official baseline; `patches/host.json` records the patch target and changed packages. No realization lock is selected. Start here for current effects and operations; selected LOGs explain consequential choices, and any historical LOCK is optional recovery evidence.

### Sources, ownership and data

`packages/dsh-spawn-agent/src/index.ts` registers `spawn_agent` over the Host continuable-subagent service. `Config.subagentProvider` selects the carrier (currently `spawn`); caller-selected LLM provider/model live in the child descriptor. The Host owns child persistence, continuation, cancellation and execution. Required Host effects are selected child presets, durable tool additions/restrictions and scoped imports with child execution identity. `ContinuableStartSpec.request` exposes `agentPreset` and `additionalTools`; scoped `tools.importFrom` performs imports. These API names describe the current implementation, not permanent product requirements. This repository carries the exact reversible Host patch and no separate runtime data store.

The [manifest](../../packages/dsh-spawn-agent/package.json), [Bundle patch](../../packages/dsh-spawn-agent/cordis.patch.yml) and [build script](../../scripts/build.mjs) own the current executable paths. Read the selected Harness checkout’s `apps/cli/reference/README.md` for profile composition and `docs/development.md` for its build prerequisites. Build against the same checkout that will run the profile, with its dependencies and required peer artifacts ready. Build scripts create local dependency links and `lib/`; these are replaceable outputs, unlike runtime data.

### Build, compose and remove

The repository root is a private development workspace; `packages/dsh-spawn-agent/` is the sole installable package. The npm name, package version, Bundle identity and public exports remain independent of other repositories. Source, build configs, tests, resources and output belong to that package; `.intent/`, Agent guidance and operation scripts stay at the repository root. There is no runtime forwarding package at the root. Self-owned code uses MIT.

Run the following from this repository root, with absolute paths for the selected Harness checkout and Home and one explicit profile name:

```sh
export DSH_CHECKOUT=/absolute/harness
export DSH_HOME=/absolute/home
export DSH_PROFILE=web
npm run host:check
npm run host:apply
npm run build
npm run setup
npm run setup -- --install
npm run inspect
npm run remove
npm run remove -- --remove
npm run host:remove
```

`host:check` reports whether the exact patch is absent, present with this repository’s receipt, or present without its receipt. `host:apply` verifies the official baseline, applies the complete patch and writes the receipt; `host:remove` reverses only a matching owned receipt and exact patch. Apply it before building Host declarations. `setup` and `remove` default to checks; only `--install` and `--remove` write. `inspect` reads the profile manifest, lockfile and resolved package without initializing the profile or reconciling its Bundle list. Build requires prepared Host declarations and this workspace's installed development tools; prepare dependencies explicitly with `pnpm install --ignore-scripts`. Local TypeScript is pinned to 5.9.3. Build links only declared Host peers inside the child package and writes its `lib/`.

Installation uses the built CLI at `$DSH_CHECKOUT/apps/cli/lib/bin.js` and the selected `DSH_HOME`/`DSH_PROFILE`, never an unrelated PATH CLI. It adds the absolute `packages/dsh-spawn-agent/` path through `dsh plugin`; removal uses the same transaction. The transaction owns dependency, pnpm lockfile, resolution and Bundle changes. After installation, `inspect` must name the selected package directory, one Bundle and a matching lock entry. After removal, the manifest dependency, root lock importer entry and Bundle must all be absent. An unreferenced `node_modules` entry, whether resolvable or broken, produces a `residualEntry` warning without restoring profile membership; partial membership remains inconsistent. No operation restarts a service.

For an existing root-package installation, inspect the current profile and retain its overrides, runtime data and existing Host receipt. Build the candidate, then use `setup --install` to replace the old root `link:`/`file:` coordinate with the child package through the selected CLI. Do not hand-edit only the Bundle or manifest. Update consumer-owned build aliases, scripts and paths that read the old root `src/`, `lib/` or patch locations; stable npm imports remain unchanged. A prior build or historical receipt does not establish acceptance of the changed profile. Probe changed composition in a private Home with the target package set before an authorized managed activation.

### Upgrade and verification

After a Harness upgrade, inspect `startContinuable`, preset selection, tool imports, agent options and descriptor/resume behavior in the target before adapting `packages/dsh-spawn-agent/src/index.ts`. Preserve permissive routing and child identity; a new catalog API is not a reason to add a creation allowlist. If native composition supplies the same tool, choose one owner and remove the patch contribution. Regenerate the patch and its exact baseline metadata together, or retire it when upstream supplies every required effect.

`DSH_CHECKOUT=/absolute/harness npm test` checks profile membership reporting with isolated temporary Homes, including residual links and incomplete records. The build checks TypeScript compatibility; the multi-route, preset/tool composition, continuation, cold-resume and unlisted-identifier observations above require a composed profile and real provider calls. Include an unavailable route and a cancelled/failed child; a returned id alone is not provider success.

Retain Host sessions and child descriptors. Removal disables future `spawn_agent` calls; it does not erase existing children or their ordinary continuation service. The integrated Host writes descriptor version 5 with nested `composition`. Its reader accepts released version-3 records with inherited composition and private version-4 records with explicit flat composition, normalizing them in memory. The Host owns those readers and any later data migration; this plugin does not rewrite stored records or promise downgrade support. Neither build nor source integration authorizes migration or service restart. Preserve historical patch receipts without using them to reverse Host-owned support.

## Conditional avoidance

- `list_subagent_models`, `list_models`, local provider model settings and `allowedRoutes` model entries must not become a plugin-owned creation allowlist.
- An adapter rejection, cancellation or network failure must not be rewritten as proof that the identifier is invalid.
- The plugin does not promise that every adapter can execute every identifier. In particular, removing plugin preflight cannot make an adapter with a closed executable model set accept an unconfigured model.
- Returning a child id must not be described as proof that its first provider request succeeded; the target continuable lifecycle may accept the inbox before execution.

## Runtime commitments

- `spawn_agent` does not invoke the official `tool-subagent` model-authorization preflight. That tool retains its deployment policy; this independent tool forwards every non-empty provider/model pair to the ordinary child route.
- When the target's continuable lifecycle accepts an inbox before executing its first provider call, the tool distinguishes child creation from provider success and leaves later failure visible through that lifecycle. A target that executes before returning may report the same adapter failure synchronously instead.

Exact labels, error copy and the carrier provider are not yet locked behavior and may follow the target until the user says one must remain.

## Non-goals

- Replacing the official subagent lifecycle or continuation service.
- Owning the model catalog, credentials, or provider configuration.
- Preserving the injector-based loading mechanism.
