

const store = {
  alwaysAllowed: new Set(),
}

export function isAlwaysAllowed(toolName) {
  return store.alwaysAllowed.has(toolName)
}

export function grantAlwaysAllow(toolName) {
  store.alwaysAllowed.add(toolName)
}

export function resetPermissions() {
  store.alwaysAllowed.clear()
}

export function shouldAskPermission(toolName) {
  // Read-only tools don't need permission
  const readOnlyTools = new Set(['Read', 'Glob', 'Grep'])
  if (readOnlyTools.has(toolName)) return false

  // Previously granted always-allow
  if (isAlwaysAllowed(toolName)) return false

  return true
}

export function formatPermissionPrompt(request) {
  const inputPreview = Object.entries(request.input)
    .map(([key, value]) => {
      const str = typeof value === 'string' ? value : JSON.stringify(value)
      const truncated = str.length > 200 ? str.slice(0, 200) + '...' : str
      return `  ${key}: ${truncated}`
    })
    .join('\n')

  return `\n${request.toolName} wants to:\n${request.description}\n\n${inputPreview}\n`
}
