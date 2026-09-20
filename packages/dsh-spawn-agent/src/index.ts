/**
 * Start continuable children with caller-selected models, presets, and tools.
 * The Host owns creation, scoped composition, persistence, and continuation.
 */
import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'
import z from '@deepseek-ai/schemastery'
// Type-only：让 `ctx.subagents` 的声明合并生效（SubagentRuntime 注册在 dsh-subagent）。
import type {} from '@deepseek-ai/dsh-subagent'

export const name = '@dsh-external/dsh-spawn-agent'
export const inject = ['tools', 'subagents']

export interface Config {
  /** 承载子代理的 subagent provider 名（默认 `spawn`，官方 fresh-child continuable provider）。 */
  subagentProvider: string
}

export const Config: z<Config> = z.object({
  subagentProvider: z.string().default('spawn'),
})

interface SpawnArgs {
  description: string
  prompt: string
  provider: string
  model: string
  preset?: string
  addTools?: string[]
  disableTools?: string[]
}

/**
 * Register the model-facing child creation tool.
 * @param ctx - Host context with tools and continuable subagents.
 * @param config - Subagent carrier selection.
 */
export function apply(ctx: Context, config: Config): void {
  ctx.effect(() => ctx.tools.register(defineTool({
    name: 'spawn_agent',
    description:
      'Spawn a background subagent that runs on a caller-chosen LLM provider + model and stays '
      + 'chat-continuable. Use it to run several children each on a DIFFERENT model in parallel; the '
      + 'returned subagent id is continued with `send_message`. `list_subagent_models` and `list_models` '
      + 'are optional discovery: an unlisted provider-interpreted model id may still be used. '
      + 'Omit preset to inherit your current preset, or select a different preset for the child. '
      + 'addTools supplements that preset from the runtime’s registered tools; disableTools takes precedence. '
      + 'The child retains its selected composition when continued.',
    parameters: {
      description: {
        type: 'string',
        required: true,
        description: 'Short display label for this child (3-5 words).',
      },
      prompt: {
        type: 'string',
        required: true,
        description: 'The self-contained task for the child; it does not see this conversation.',
      },
      provider: {
        type: 'string',
        required: true,
        description: 'LLM provider route for this child; discovery may suggest one but is not an allowlist.',
      },
      model: {
        type: 'string',
        required: true,
        description: 'Provider-interpreted model id; it may be absent from local discovery or settings.',
      },
      preset: {
        type: 'string',
        description: 'Child agent preset id. Omit to inherit the calling agent’s current preset.',
      },
      addTools: {
        type: 'array',
        items: { type: 'string' },
        description: 'Registered runtime tools to supplement the child preset, including tools absent from your own catalog. This adds tool definitions, not the source preset’s prompt sections.',
      },
      disableTools: {
        type: 'array',
        items: { type: 'string' },
        description: 'Tools to disable for the child, including tools named in addTools. Child lifecycle reporting tools remain available.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          subagentId: { type: 'string', required: true },
        },
      },
      render: (args: { model?: string }, value: { subagentId: string }) => [{
        type: 'text',
        text: `started subagent ${value.subagentId} on model ${args.model ?? '(unknown)'}; continue it with send_message`,
      }],
    },
    async execute(args: SpawnArgs, exec) {
      const parent = exec.agent
      if (!parent) {
        throw new Error('spawn_agent requires a calling agent (exec.agent was undefined)')
      }
      if (args.description.trim() === '') throw new Error('spawn_agent requires a non-empty child label')
      if (args.prompt.trim() === '') throw new Error('spawn_agent requires a self-contained child task')
      if (args.provider.trim() === '') throw new Error('spawn_agent requires a non-empty provider route')
      if (args.model.trim() === '') throw new Error('spawn_agent requires a non-empty model id')
      const started = await ctx.subagents.startContinuable({
        provider: config.subagentProvider,
        label: args.description,
        request: {
          prompt: [{ type: 'text', text: args.prompt }] as ContentBlock[],
          parent,
          agentOptions: { provider: args.provider, model: args.model },
          ...args.preset !== undefined ? { agentPreset: args.preset } : {},
          ...args.addTools?.length ? { additionalTools: args.addTools } : {},
          ...args.disableTools?.length ? { toolFilter: { deny: args.disableTools } } : {},
        },
        signal: exec.signal,
      })
      return { subagentId: started.childId }
    },
  })), '@dsh-external/dsh-spawn-agent: spawn_agent tool')
}
