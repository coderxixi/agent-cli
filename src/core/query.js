import { toolRegistry } from '../tools/registry.js'
import { shouldAskPermission } from '../utils/permission.js'
import { microcompactMessages } from '../compact/micro-compact.js'


export async function runQuery(
  client,
  messages,
  systemPrompt,
  callbacks,
  maxToolRounds = 20,
) {
  const tools = toolRegistry.toApiFormat()
  let currentMessages = [...messages]

  // Run microcompact before each query to trim old tool results
  const mcResult = microcompactMessages(currentMessages)
  if (mcResult.toolsCleared > 0) {
    currentMessages = mcResult.messages
  }

  for (let round = 0; round < maxToolRounds; round++) {
    const assistantBlocks = []
    let fullText = ''
    let stopReason = ''

    const stream = client.streamChat(currentMessages, tools, systemPrompt)
    for await (const event of stream) {
      switch (event.type) {
        case 'text_delta':
          fullText += event.text
          callbacks.onTextDelta(event.text)
          break

        case 'tool_use_start':
          callbacks.onToolStart(event.name, event.id)
          break

        case 'tool_use_end': {
          assistantBlocks.push({
            type: 'tool_use',
            id: event.id,
            name: event.name,
            input: event.input,
          })
          break
        }

        case 'done':
          stopReason = event.stopReason
          break

        case 'error':
          callbacks.onError(event.error)
          return currentMessages
      }
    }

    if (fullText) {
      assistantBlocks.unshift({ type: 'text', text: fullText })
    }

    const assistantMessage = {
      role: 'assistant',
      content: assistantBlocks,
    }
    currentMessages = [...currentMessages, assistantMessage]

    const hasToolUse = assistantBlocks.some(b => b.type === 'tool_use')
    if (stopReason !== 'tool_use' || !hasToolUse) {
      return currentMessages
    }

    // Execute tools with permission check
    const toolResultBlocks = []
    for (const block of assistantBlocks) {
      if (block.type !== 'tool_use') continue
      const tool = toolRegistry.get(block.name)
      if (!tool) {
        toolResultBlocks.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: `Unknown tool: ${block.name}`,
          is_error: true,
        })
        continue
      }

      // Permission check
      if (shouldAskPermission(block.name)) {
        let allowed = true
        if (callbacks.onPermissionRequest) {
          allowed = await callbacks.onPermissionRequest(block.name, block.input)
        }
        if (!allowed) {
          toolResultBlocks.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: 'Permission denied by user.',
            is_error: true,
          })
          callbacks.onToolResult(block.name, 'Permission denied')
          continue
        }
      }

      let result;
      try {
        const parsed = tool.parameters.safeParse(block.input)
        if (!parsed.success) {
          result = `Invalid parameters: ${parsed.error.message}`
          toolResultBlocks.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result,
            is_error: true,
          })
          callbacks.onToolResult(block.name, result)
          continue
        }
        result = await tool.execute(parsed.data)
      } catch (err) {
        result = `Error: ${err instanceof Error ? err.message : String(err)}`
        toolResultBlocks.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: result,
          is_error: true,
        })
        callbacks.onToolResult(block.name, result)
        continue
      }

      callbacks.onToolResult(block.name, result)
      toolResultBlocks.push({
        type: 'tool_result',
        tool_use_id: block.id,
        content: result,
      })
    }

    const toolResultMessage = {
      role: 'user',
      content: toolResultBlocks,
    }
    currentMessages = [...currentMessages, toolResultMessage]
  }

  return currentMessages
}
