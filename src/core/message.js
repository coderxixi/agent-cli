

export function createUserMessage(text) {
  return { role: 'user', content: text }
}

export function createToolResultMessage(
  toolUseId,
  result,
  isError = false,
) {
  return {
    role: 'user',
    content: [
      {
        type: 'tool_result',
        tool_use_id: toolUseId,
        content: result,
        is_error: isError,
      },
    ],
  }
}

export function extractTextBlocks(message) {
  if (typeof message.content === 'string') return message.content
  return message.content
    .filter((block) => block.type === 'text')
    .map(block => block.text)
    .join('')
}

export function extractToolUseBlocks(message) {
  if (typeof message.content === 'string') return []
  return message.content.filter(
    (block) => block.type === 'tool_use',
  )
}
