/*
 * @Author: coderxixi 976344695@qq.com
 * @Date: 2026-04-02 15:25:37
 * @LastEditors: coderxixi 976344695@qq.com
 * @LastEditTime: 2026-04-02 15:34:27
 * @FilePath: /agent-cli/src/ui/app.jsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Box, Text, useApp } from 'ink'
import {TextInput} from './text-input.jsx'
export default function App() {
  const [isProcessing, setIsProcessing] = useState(false)
  const handleSubmit = useCallback(
    (input) => {
      console.log(input)
    }
  )
  return (
    <Box flexDirection="column" height="100%">
      <Box flexDirection="column" flexGrow={1} overflowY="hidden" padding={1}>
        <Text color="magenta" bold>
         XIXI Code
        </Text>

      </Box>

      <TextInput onSubmit={handleSubmit} isProcessing={isProcessing} />
    </Box>
  );
}