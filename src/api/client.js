import Anthropic from '@anthropic-ai/sdk'


export class ApiClient {
  client = null;
  config = null;

  constructor(config) {
    this.config = config;
    this.client = new Anthropic({
      apiKey: this.config.apiKey,
      baseURL: this.config.baseUrl,
    });
  }

  async *streamChat(
    messages,
    tools = [],
    systemPrompt = '',
  ) {
    const params = Anthropic.Messages.MessageCreateParamsStreaming({
      stream: true,
      model: this.config.model,
      max_tokens: this.config.maxTokens,
      messages: this.normalizeMessages(messages),
      ...(tools.length > 0 && { tools }),
      ...(systemPrompt && { system: systemPrompt }),
    });

    let currentToolId = '';
    let currentToolName = '';
    let currentToolInput = '';
    let usage = { inputTokens: 0, outputTokens: 0 };
    let stopReason = '';

    try {
      const stream = this.client.messages.stream(params)

      for await (const event of stream) {
        switch (event.type) {
          case 'message_start':
            if (event.message.usage) {
              usage.inputTokens = event.message.usage.input_tokens
            }
            break

          case 'content_block_start':
            if (event.content_block.type === 'tool_use') {
              currentToolId = event.content_block.id
              currentToolName = event.content_block.name
              currentToolInput = ''
              yield {
                type: 'tool_use_start',
                id: currentToolId,
                name: currentToolName,
                input: {},
              }
            }
            break

          case 'content_block_delta':
            if (event.delta.type === 'text_delta') {
              yield { type: 'text_delta', text: event.delta.text }
            } else if (event.delta.type === 'input_json_delta') {
              currentToolInput += event.delta.partial_json
            }
            break

          case 'content_block_stop': {
            if (currentToolId) {
              let parsedInput = {}
              try {
                parsedInput = JSON.parse(currentToolInput || '{}')
              } catch {
                parsedInput = {}
              }
              yield {
                type: 'tool_use_end',
                id: currentToolId,
                name: currentToolName,
                input: parsedInput,
              }
              currentToolId = ''
              currentToolName = ''
              currentToolInput = ''
            }
            break
          }

          case 'message_delta':
            stopReason = event.delta.stop_reason ?? ''
            if (event.usage) {
              usage.outputTokens = event.usage.output_tokens
            }
            break
        }
      }

      yield { type: 'done', stopReason, usage }
    } catch (error) {
      yield {
        type: 'error',
        error: error instanceof Error ? error : new Error(String(error)),
      }
    }
  }

  normalizeMessages(
    messages,
  ) {
    const result = []
    for (const msg of messages) {
      if (typeof msg.content === 'string') {
        result.push({ role: msg.role, content: msg.content })
      } else if (Array.isArray(msg.content)) {
        const blocks = []
        for (const block of msg.content) {
          if (block.type === 'text') {
            blocks.push({ type: 'text', text: block.text })
          } else if (block.type === 'tool_result') {
            blocks.push({
              type: 'tool_result',
              tool_use_id: block.tool_use_id,
              content: typeof block.content === 'string' ? block.content : String(block.content),
              is_error: block.is_error,
            })
          }
        }
        result.push({ role: msg.role, content: blocks })
      }
    }
    return result
  }
}
