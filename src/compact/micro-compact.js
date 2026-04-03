

const CLEARED_MARKER = '[Old tool result content cleared]'

// Tools whose results can be safely cleared (read-only output)
const COMPACTABLE_TOOLS = new Set(['Read', 'Bash', 'Grep', 'Glob', 'WebSearch', 'WebFetch'])


/**
 * Count-based microcompact: when more than maxToolResults compactable results
 * exist, clear the oldest ones (keep only the last N).
 *
 * Only replaces tool_result content with a marker — preserves conversation
 * structure. No LLM call needed.
 */
export function microcompactMessages(
   messages,
  options,
) {
  const maxResults = options?.maxToolResults ?? 30
  const keepRecent = options?.keepRecent ?? 10

  const compactableIds = collectCompactableToolIds(messages)
  if (compactableIds.length <= maxResults) {
    return { messages, tokensSaved: 0, toolsCleared: 0 }
  }

  const keepSet = new Set(compactableIds.slice(-keepRecent))
  const clearSet = new Set(compactableIds.filter(id => !keepSet.has(id)))

  return clearToolResults(messages, clearSet)
}

/**
 * Time-based microcompact: when the gap since last assistant message exceeds
 * a threshold (e.g. 60 minutes), clear old tool results.
 */
export function timeBasedMicrocompact(
   messages,
  options,
) {
  const gapThreshold = options?.gapThresholdMinutes ?? 60
  const keepRecent = Math.max(1, options?.keepRecent ?? 5)

  const compactableIds = collectCompactableToolIds(messages)
  const keepSet = new Set(compactableIds.slice(-keepRecent))
  const clearSet = new Set(compactableIds.filter(id => !keepSet.has(id)))

  if (clearSet.size === 0) {
    return { messages, tokensSaved: 0, toolsCleared: 0 }
  }

  return clearToolResults(messages, clearSet)
}

function clearToolResults(
  messages,
  clearSet,
) {
  let tokensSaved = 0
  let toolsCleared = 0

  const result = messages.map(msg => {
    if (msg.role !== 'user' || typeof msg.content === 'string') return msg
    if (!Array.isArray(msg.content)) return msg

    let touched = false
    const newContent = msg.content.map(block => {
      if (
        block.type === 'tool_result' &&
        clearSet.has(block.tool_use_id) &&
        typeof block.content === 'string' &&
        block.content !== CLEARED_MARKER
      ) {
        tokensSaved += estimateTokens(block.content)
        toolsCleared++
        touched = true
        return { ...block, content: CLEARED_MARKER }
      }
      return block
    })

    if (!touched) return msg
    return { ...msg, content: newContent }
  })

  return { messages: result, tokensSaved, toolsCleared }
}

function collectCompactableToolIds(messages) {
  const ids = []
  for (const msg of messages) {
    if (msg.role !== 'assistant' || typeof msg.content === 'string') continue
    if (!Array.isArray(msg.content)) continue
    for (const block of msg.content) {
      if (block.type === 'tool_use' && COMPACTABLE_TOOLS.has(block.name)) {
        ids.push(block.id)
      }
    }
  }
  return ids
}

function estimateTokens(text) {
  return Math.ceil(text.length / 3.5)
}
