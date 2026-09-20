# @dsh-external/dsh-spawn-agent

注册 `spawn_agent` 工具：调用方显式指定 LLM provider + model，在 continuable subagent provider（默认 `spawn`）上启动可延续聊天的子代理。每次调用可以选择子代理 preset，并从运行时已注册工具中补充工具或禁用工具。省略 preset 时沿用主代理当前 preset。

## 工具参数

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `description` | 是 | 子代理的短标签（3-5 词），用于展示 |
| `prompt` | 是 | 子代理的自包含任务；它看不到父对话 |
| `provider` | 是 | LLM provider 路由；`list_subagent_models`／`list_models` 可用于发现，但不是 allowlist |
| `model` | 是 | 由 provider 解释的模型 id；允许不在本地目录或设置中 |
| `preset` | 否 | 子代理 preset id；省略时沿用主代理当前 preset |
| `addTools` | 否 | 从运行时已注册目录补充的工具名数组；允许主代理当前不可见的工具；不复制来源 preset 的提示词或监听器 |
| `disableTools` | 否 | 禁用工具名数组；优先于 `addTools`，不移除子代理自身的生命周期汇报工具 |

返回 `{ subagentId }`：用官方 `send_message` 按该 id 继续聊天。模型、选定的 preset 和工具调整会持久保存，子会话恢复时继续使用。preset 控制提示词、技能和基础工具，任务角色写在 `prompt` 中；工具没有额外的 persona 参数。

例如，`preset: "minimal", addTools: ["shared_room"], disableTools: ["str_replace_editor"]` 使用 minimal preset，补充已注册的 shared_room，并禁用编辑器。补充的工具以子代理身份执行。不存在的 preset 或工具会明确报错；不会自动安装插件；主代理当前可见目录不作为工具白名单。

## 实现要点

- 目标是官方 Harness `dsh-v0.1.6-alpha.2` 加仓库内的自足 Host patch。Host 的 `ctx.subagents.startContinuable` 支持 `agentPreset`、`additionalTools`，`tools.importFrom` 直接复用 `ToolDefinition`。构建与运行使用同一套 Host；仅满足 npm 版本范围不能证明这些扩展存在。
- Host 拥有描述符与恢复格式。本插件的 patch 同时包含 tools 与 subagent 改动，不依赖 warm-minimal、未发布 Host commit 或另一份 patch 的安装顺序。它不迁移或删除子会话；构建、patch ownership 和 profile 操作见根 README。
- `description` 与 `prompt` 必须非空；任务内容由调用方提供完整上下文。
- `provider`/`model` 只要求非空。插件不使用 `list_subagent_models`、`list_models`、本地模型设置、`allowedRoutes` model entries 或 adapter metadata 作为创建 allowlist；已注册 provider 的正常 preparation/call 路径决定能否执行该 id。
- continuable lifecycle 在接收 child inbox 后即可返回 `{ subagentId }`。若 adapter 不支持所选 id，失败会作为该子代理的普通首轮错误返回，而不是被本插件误报成“模型无效”。
- 可配置 `Config.subagentProvider`（默认 `spawn`），cordis.yml 可改承载 provider。

## 安装与维护

构建、profile 安装、升级适配、卸载、数据保留和验证入口见 [STATE 安装维护地图](../../.intent/state/STATE.md#installation-and-maintenance-map)。STATE 区分用户要求保留的效果与当前实现；历史安装记录不代表当前部署已验证。

Build, profile and membership-test command names are listed in the [root operation table](../../README.md); this directory is the only installable package coordinate.
