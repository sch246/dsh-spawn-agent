# Integrated continuable composition consumer

Date: 2026-09-20

The candidate consumes official Harness `dsh-v0.1.6-alpha.2` plus the integrated continuation extension. Source inspection and plugin builds use the integration checkout at `7cfdf8b503ec752fd7013551e2c90d0e261be10d`. Request composition is captured by `packages/subagent/subagent/src/continuation.ts`, reconstructed by `child-agent.ts`, and persisted as descriptor version 5 by `descriptor.ts`. The reader retains released version-3 inheritance and normalizes private version-4 flat composition. The plugin delegates to these owners without a descriptor reader or catalog allowlist.

The c291 adapter, patch receipt operations and Host build obligations are removed from this repository. Historical receipts and stored children are preserved. The user-confirmed STATE corrections about semantic composition and the full preset/tool/resume verification cases are integrated manually, without importing unrelated dirty files from the main checkout.

The private-profile probe confirms that pnpm 10.17.1 can retain a local package symlink after removing its manifest dependency, root lock importer entry and Bundle. Removal reports those three absent records as absent membership and exposes the leftover entry through `residualEntry` and a warning. It preserves the entry rather than claiming ownership over unreferenced files. Any remaining membership record is inconsistent. The retained tests cover both resolvable and broken residual links, each partial-record case, a matching installation, and non-mutating checks of an absent Home.

Validation from the plugin workspace:

- `DSH_CHECKOUT=/root/worktrees/dsh-harness-0.1.6-integration npm run typecheck` and `npm run build` with the same environment passed against prepared Host artifacts.
- `DSH_CHECKOUT=/root/worktrees/dsh-harness-0.1.6-integration npm test` passed all seven membership tests. `node --check scripts/build.mjs`, `node --check scripts/profile.mjs`, JSON parsing, local Markdown link checks and `git diff --check` passed.
- A `node --input-type=module` assertion probe imported `lib/index.js` and verified unlisted provider/model forwarding, omitted and explicit preset/tool adjustments, blank-input rejection, and unchanged Host admission errors. This probes the consumer's request mapping, not Host child execution.
- An isolated `node --input-type=module` driver supplied private `HOME`, `DSH_HOME` and XDG paths, then called `scripts/profile.mjs setup --install`, `inspect`, and `remove --remove` through the selected built CLI. `dsh plugin --profile headless why` resolved the selected child package; `--dump-config` contained its row exactly once after add and omitted it after remove. The retained Home is `/tmp/dsh-spawn-016-SpMEm4`. The driver also verified check-only modes leave an absent Home uncreated and reject `setup --remove`.

The first private-Home attempt caused Corepack to download its latest pnpm; its own process was stopped and the successful probe selected cached pnpm 10.17.1 on a private PATH. No managed profile or service was changed. This source candidate does not establish accepted deployment, real multi-route execution, continuation or cold-resume observations from STATE; those require the composed runtime and real provider calls.
