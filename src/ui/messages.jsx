/*
 * @Author: coderxixi 976344695@qq.com
 * @Date: 2026-04-02 15:56:49
 * @LastEditors: coderxixi 976344695@qq.com
 * @LastEditTime: 2026-04-02 15:56:57
 * @FilePath: /agent-cli/src/ui/messages.jsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import React from 'react'
import { Box, Text } from 'ink'
export function Messages({ messages }) {
  return (
    <Box flexDirection="column" flexGrow={1} overflowY="hidden">
      {messages.map((msg, i) => (
        <MessageView key={i} message={msg} />
      ))}
    </Box>
  )
}

function MessageView({ message }) {
  if (message.role === 'user') {
    if (typeof message.content === 'string') {
      return (
        <Box marginBottom={1}>
          <Text color="green" bold>{'> '}</Text>
          <Text>{message.content}</Text>
        </Box>
      )
    }
    // tool_result messages — render inline
    if (Array.isArray(message.content)) {
      return (
        <Box flexDirection="column" marginBottom={0}>
          {message.content
            .filter(block => block.type === 'tool_result')
            .map((block, i) => (
              <Box key={i} marginLeft={2} flexDirection="column">
                <Text dimColor>
                  {block.is_error ? '✗' : '↳'}{' '}
                  {typeof block.content === 'string'
                    ? block.content.slice(0, 300)
                    : ''}
                  {typeof block.content === 'string' && block.content.length > 300
                    ? '...'
                    : ''}
                </Text>
              </Box>
            ))}
        </Box>
      )
    }
    return null
  }

  // assistant message
  if (typeof message.content === 'string') {
    return (
      <Box marginBottom={1}>
        <Text>{message.content}</Text>
      </Box>
    )
  }

  if (Array.isArray(message.content)) {
    return (
      <Box flexDirection="column" marginBottom={1}>
        {message.content.map((block, i) => {
          if (block.type === 'text') {
            return <Text key={i}>{block.text}</Text>
          }
          if (block.type === 'tool_use') {
            return (
              <Box key={i} marginLeft={2}>
                <Text color="yellow">⟳ {block.name}</Text>
                <Text dimColor> {JSON.stringify(block.input).slice(0, 80)}</Text>
              </Box>
            )
          }
          return null
        })}
      </Box>
    )
  }

  return null
}
