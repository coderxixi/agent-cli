
const DEFAULT_CONFIG = {
  baseUrl: 'https://coding.dashscope.aliyuncs.com/apps/anthropic',
  model: 'qwen3.5-plus',
  maxTokens: 16_384,
  contextWindow: 200_0
}

export function loadConfig(overrides) {
  const apiKey = process.env.ANTHROPIC_API_KEY ?? ''
  const baseUrl = process.env.ANTHROPIC_BASE_URL ?? DEFAULT_CONFIG.baseUrl
  const model = overrides?.model ?? process.env.MODEL ?? DEFAULT_CONFIG.model
  if (!apiKey) {
    console.error('Error: ANTHROPIC_API_KEY environment variable is required.')
    console.error('Set it via: export ANTHROPIC_API_KEY=your-key-here')
    process.exit(1)
  }
  return {
    apiKey,
    baseUrl,
    model,
    maxTokens: DEFAULT_CONFIG.maxTokens,
    contextWindow: DEFAULT_CONFIG.contextWindow,
  }
}

export function updateModel(config, newModel) {
  return { ...config, model: newModel }
}
