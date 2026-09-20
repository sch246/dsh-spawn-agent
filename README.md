# dsh-spawn-agent workspace

This repository keeps its independent Git history and intent map. The installable plugin is [packages/dsh-spawn-agent](packages/dsh-spawn-agent/README.md); the root is a private development workspace. Begin with [STATE](.intent/state/STATE.md) for effects, target prerequisites, data preservation and Host patch ownership.

The target is official Harness `dsh-v0.1.6-alpha.2` at `ddefc45fbc7f8e46dd73185e68295696d1297887`. The repository carries one self-contained Host patch for the tool-import and continuable-composition APIs; it contains no warm-minimal dependency. A checkout where the exact reverse patch succeeds is accepted as externally integrated without taking ownership or recording that checkout's commit.

Set `DSH_CHECKOUT`, `DSH_HOME` and `DSH_PROFILE` explicitly for profile operations. Prepare workspace development dependencies with `pnpm install --ignore-scripts`. Build uses local TypeScript and links only the package's declared Host peers from the selected checkout, whose declarations must already be prepared. Commands do not install dependencies automatically.

| Entry from this root | Effect |
| --- | --- |
| `npm run host:check` | Report whether the exact Host patch is applicable, externally present, or owned by this plugin's receipt. |
| `npm run host:apply` | Apply only to the exact official baseline and write an ignored ownership receipt. |
| `npm run host:remove` | Reverse only a matching owned receipt; externally present support is left unchanged. |
| `npm run build` | Build the child package against `DSH_CHECKOUT`. |
| `npm run typecheck` | Check the child compiler program. |
| `npm test` | Check profile membership reporting against the selected `DSH_CHECKOUT`. |
| `npm run setup` | Inspect the selected profile without changing it. |
| `npm run setup -- --install` | Add the built child package through the selected Host CLI and verify installation records. |
| `npm run inspect` | Read dependency, lockfile, resolved path and Bundle state. |
| `npm run remove` | Inspect removal state without changing it. |
| `npm run remove -- --remove` | Remove the profile package through the selected CLI and verify absence. |

The root is not a plugin coordinate. Apply or verify the Host patch before building Host declarations and this plugin. Replace existing root links through the setup transaction after preparing the child package; update external source/build aliases in their owning repositories. Profile removal preserves Host support and stored child sessions. Unreferenced `node_modules` entries left by pnpm are reported as `residualEntry` warnings after profile membership is absent. Old or differently named receipts remain historical evidence and do not authorize reversing shared Host code. No script restarts a service. Self-owned code is MIT; [patches/LICENSE](patches/LICENSE) covers the Host excerpts.
