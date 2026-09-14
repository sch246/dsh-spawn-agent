# dsh-spawn-agent workspace

This repository keeps its independent Git history and intent map. The installable plugin is [packages/dsh-spawn-agent](packages/dsh-spawn-agent/README.md); the root is a private development workspace. Begin with [STATE](.intent/state/STATE.md) for effects, target prerequisites, data preservation and Host patch ownership.

Set `DSH_CHECKOUT`, `DSH_HOME` and `DSH_PROFILE` explicitly for profile operations. Build uses the selected checkout's prepared declarations and local development tools; prepare dependencies explicitly with `pnpm install --ignore-scripts`. Workspace installation leaves Host peer dependencies for the build script to link from `DSH_CHECKOUT`. Commands do not install build dependencies automatically.

| Entry from this root | Effect |
| --- | --- |
| `npm run host:check` | Check the c291 Host adapter and its local ownership receipt without writing. |
| `npm run host:apply` | Apply the adapter to `DSH_CHECKOUT` and record ownership under its ignored `.dsh-build/external-patches/`. |
| `npm run host:remove` | Reverse an unchanged adapter owned by that receipt; rejects unowned or conflicting edits. |
| `npm run build` | Build the child package; requires `DSH_CHECKOUT`. |
| `npm run typecheck` | Check the owning compiler programs. |
| `npm run setup` | Check the selected profile and, where owned, Host patch. |
| `npm run setup -- --install` | Install `packages/dsh-spawn-agent/` through the selected Host CLI and verify profile resolution. |
| `npm run inspect` | Read dependency, lockfile, resolved path and Bundle state without changing the profile. |
| `npm run remove` | Check removal state and, where owned, patch applicability. |
| `npm run remove -- --remove` | Remove the profile package; Host removal rules remain in STATE. |

The root is not a plugin coordinate. Migrate existing root links with the setup transaction after preparing the child package; update external source/build aliases in their owning repositories. Package versions, npm identities, exports and feature data remain independent. No script restarts a service. Self-owned code is MIT; any `patches/LICENSE` retains the Host excerpts' original MIT notice.

The target-specific [Host adapter](patches/host.json) is based on immutable upstream c291e7961a515f6d7af9304e7fd1d257929aef26. Apply its declared dependencies and this adapter before building the Host declarations and plugin. `setup --install` requires the adapter to be present. Removing profile membership preserves the Host adapter and stored child sessions; use `host:remove` separately only after all consumers stop requiring it, then rebuild the Host. Descriptor version 4 refuses earlier child descriptors; rolling back the Host also prevents its version-4 children from cold-resuming. Neither direction migrates or deletes child data.
