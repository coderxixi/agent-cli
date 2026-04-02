
import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'

export function TextInput({ onSubmit, isProcessing }) {
  const [input, setInput] = useState('')

  useInput((ch, key) => {
    if (isProcessing) return

    if (key.return) {
      if (input.trim()) {
        onSubmit(input.trim())
        setInput('')
      }
      return
    }

    if (key.backspace || key.delete) {
      setInput(prev => prev.slice(0, -1))
      return
    }

    if (key.escape) {
      setInput('')
      return
    }

    if (ch && !key.ctrl && !key.meta) {
      setInput(prev => prev + ch)
    }
  })

  return (
    <Box borderStyle="round" borderColor="cyan" paddingX={1}>
      <Text color="cyan" bold={true}>{'❯ '}</Text>
      <Text>
        {isProcessing ? '' : input}
        {!isProcessing && <Text backgroundColor="cyan"> </Text>}
      </Text>
      {isProcessing && <Text color="yellow">Thinking…</Text>}
    </Box>
  )
}
