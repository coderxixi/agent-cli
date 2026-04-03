
import React from 'react'
import { Box, Text } from 'ink'



export function StatusBar({ model, tokenUsage, contextWindow, isThinking }) {
  const percent = Math.round((tokenUsage / contextWindow) * 100)
  const barWidth = 20
  const filled = Math.round((percent / 100) * barWidth)
  const bar = '█'.repeat(filled) + '░'.repeat(barWidth - filled)

  return (
    <Box borderStyle="single" borderColor="gray" paddingX={1}>
      <Text dimColor>
        <Text color="cyan">{model}</Text>
        {' │ '}
        <Text color={percent > 80 ? 'red' : percent > 60 ? 'yellow' : 'green'}>
          {bar}
        </Text>
        {' '}
        <Text>{tokenUsage.toLocaleString()} / {contextWindow.toLocaleString()} tokens</Text>
        {isThinking && <Text color="blue"> ● thinking…</Text>}
      </Text>
    </Box>
  )
}
