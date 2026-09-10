# DSH spawn-agent

Status: draft product map for independent selectable-model delegation retained while `super-injector` retires. Earlier records report an installed alpha.2 candidate; its current deployment and semantic acceptance are not established here.

## Product direction

Let a parent Agent start continuable children on caller-selected provider and model identifiers. Different calls may select different models and agent presets, while each child keeps its selected route, preset and tool adjustments for later continuation. Discovery tools may help choose identifiers but do not limit what the caller can attempt.

## Required capabilities and verification

- The plugin can be installed and removed through ordinary profile composition without `super-injector`.
- `spawn_agent` requires a self-contained child task, a short child label, and non-empty provider and model identifiers from the caller.
- `spawn_agent` accepts an optional `preset`; omission inherits the parent’s current preset. An explicit preset supplies the child’s prompt sections, skills and base tools. Task-specific role instructions belong in `prompt`; no separate persona argument is exposed.
- `addTools` supplements the chosen preset with named tools registered in the runtime, including tools absent from the parent’s visible catalog. It imports tool definitions with their attribution and child execution identity, not the source preset’s prompt sections or event listeners. Existing child-preset tools keep their own definitions. Resolution prefers an existing child tool, then the parent’s registrations regardless of visibility restrictions, then other registered tools. Unknown names fail explicitly; no parent-visible allowlist is imposed.
- `disableTools` removes named inherited or added capabilities from model visibility and execution; disabling wins when the same name is added. Child-owned lifecycle reporting remains available. Empty tool arrays mean no adjustment.
- The selected preset and tool adjustments survive continuation and cold resume. Missing presets or unavailable imported tools fail explicitly at reconstruction instead of substituting a different child composition.
- The plugin does not reject a model because it is absent from `list_models`, a local model catalog or local model settings. It delegates provider/model interpretation to the runtime route used by the child.
- A successful call returns the child id accepted by the official continuable-subagent lifecycle. The parent can continue that child through the ordinary continuation tool.
- Multiple calls may select different provider/model pairs. Continuing one child retains that child's original pair and does not inherit a later call's selection.
- The caller receives ordinary lifecycle failure when admission, persistence, depth, shutdown, cancellation or child creation prevents a continuable child.
- Retiring `super-injector` does not remove or duplicate the capability.

Relevant verification uses the real composed profile to start at least two children on different routes, continue both, and inspect the provider/model actually used. It also attempts an identifier omitted from advisory discovery and distinguishes plugin acceptance from the adapter's later execution decision.

## Installation and maintenance map

The recorded target is Harness alpha.2 at the revision in `STATE.json.resources`; it is compatibility evidence, not a permanent runtime requirement or proof of the present deployment. No realization lock is selected. Start here for current effects and operations; selected LOGs explain consequential choices, and any historical LOCK is optional recovery evidence.

### Sources, ownership and data

`packages/dsh-spawn-agent/src/index.ts` registers `spawn_agent` over the Host continuable-subagent service. `Config.subagentProvider` selects the carrier (currently `spawn`); caller-selected LLM provider/model live in the child descriptor. The Host owns child persistence, continuation, cancellation and execution. This repository carries no Host patch and no separate runtime data store. The selected Host must provide `SubagentStartRequest.agentPreset`, `additionalTools`, and scoped `tools.importFrom`; install the matching Host revision before activating this plugin build.

The [manifest](../../packages/dsh-spawn-agent/package.json), [Bundle patch](../../packages/dsh-spawn-agent/cordis.patch.yml) and [build script](../../scripts/build.mjs) own the current executable paths. Read the selected Harness checkout’s `apps/cli/reference/README.md` for profile composition and `docs/development.md` for its build prerequisites. Build against the same checkout that will run the profile, with its dependencies and required peer artifacts ready. Build scripts create local dependency links and `lib/`; these are replaceable outputs, unlike runtime data.

### Build, compose and remove

The repository root is a private development workspace; `packages/dsh-spawn-agent/` is the sole installable package. The npm name, package version, Bundle identity and public exports remain independent of other repositories. Source, build configs, tests, resources and output belong to that package; `.intent/`, Agent guidance and operation scripts stay at the repository root. There is no runtime forwarding package at the root. Self-owned code uses MIT; Host patch excerpts retain their upstream license where present.

Run the following from this repository root, with absolute paths for the selected Harness checkout and Home and one explicit profile name:

```sh
export DSH_CHECKOUT=/absolute/harness
export DSH_HOME=/absolute/home
export DSH_PROFILE=web
npm run build
npm run setup
npm run setup -- --install
npm run inspect
npm run remove
npm run remove -- --remove
```

`setup` and `remove` default to checks; only `--install` and `--remove` write. `inspect` reads the profile manifest, lockfile and resolved package without initializing the profile or reconciling its Bundle list. Build requires prepared Host declarations and this workspace's installed development tools; prepare dependencies explicitly with `pnpm install --ignore-scripts`. Local TypeScript is pinned to 5.9.3 and tsdown, where used, to 0.22.14; commands invoke Node tools directly and do not install dependencies.

Installation uses the built CLI at `$DSH_CHECKOUT/apps/cli/lib/bin.js` and the selected `DSH_HOME`/`DSH_PROFILE`, never an unrelated PATH CLI. It adds the absolute `packages/dsh-spawn-agent/` path through `dsh plugin`; removal uses the same transaction. The transaction owns dependency, pnpm lockfile, resolution and Bundle changes. After installation, `inspect` must name the selected package directory, one Bundle and a matching lock entry. After removal, dependency, resolution and Bundle must be absent; retained transitive consumers require investigation. No operation restarts a service.

For an existing root-package installation, inspect the current profile and retain its overrides, runtime data and existing Host receipt. Build the candidate, then use `setup --install` to replace the old root `link:`/`file:` coordinate with the child package through the selected CLI. Do not hand-edit only the Bundle or manifest. Update consumer-owned build aliases, scripts and paths that read the old root `src/`, `lib/` or patch locations; stable npm imports remain unchanged. A prior build or historical receipt does not establish acceptance of the changed profile. Probe changed composition in a private Home with the target package set before an authorized managed activation.

### Upgrade and verification

After a Harness upgrade, inspect `startContinuable`, preset selection, tool imports, agent options and descriptor/resume behavior in the target before adapting `packages/dsh-spawn-agent/src/index.ts`. Preserve permissive routing and child identity; a new catalog API is not a reason to add a creation allowlist. If native composition supplies the same tool, choose one owner and remove the duplicate contribution. Add a locally marked, attributable Host patch only if a required effect has no usable native extension; retire it when upstream supplies that effect.

There is no package test script. The build checks TypeScript compatibility; the multi-route, continuation, cold-resume and unlisted-identifier observations above require a composed profile and real provider calls. Include an unavailable route and a cancelled/failed child; a returned id alone is not provider success.

Retain Host sessions and child descriptors. Removal disables future `spawn_agent` calls; it does not erase existing children or their ordinary continuation service. The matching Host uses descriptor version 4 for tool additions and refuses earlier descriptor versions. Existing version-3 children remain stored but cannot cold-resume under that Host; activation must account for those children, and neither build nor source integration authorizes migration or service restart.

## Conditional avoidance

- `list_models` and local provider model settings must not become a plugin-owned creation allowlist.
- An adapter rejection, cancellation or network failure must not be rewritten as proof that the identifier is invalid.
- The plugin does not promise that every adapter can execute every identifier. In particular, removing plugin preflight cannot make an adapter with a closed executable model set accept an unconfigured model.
- Returning a child id must not be described as proof that its first provider request succeeded; the target continuable lifecycle may accept the inbox before execution.

## Target-dependent commitments

- When the target runtime supports virtual provider routes through middleware, `spawn_agent` accepts those routes without requiring a registered adapter merely for early validation.
- When the deployment has an explicit authorization allowlist for subagent model use, `spawn_agent` respects that authorization capability. A target without such a policy does not gain one from discovery or adapter configuration.
- When the target's continuable lifecycle accepts an inbox before executing its first provider call, the tool distinguishes child creation from provider success and leaves later failure visible through that lifecycle. A target that executes before returning may report the same adapter failure synchronously instead.

Exact labels, error copy and the carrier provider are not yet locked behavior and may follow the target until the user says one must remain.

## Non-goals

- Replacing the official subagent lifecycle or continuation service.
- Owning the model catalog, credentials, or provider configuration.
- Preserving the injector-based loading mechanism.
