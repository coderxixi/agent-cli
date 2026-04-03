/*
 * @Author: coderxixi 976344695@qq.com
 * @Date: 2026-04-02 15:25:37
 * @LastEditors: coderxixi 976344695@qq.com
 * @LastEditTime: 2026-04-02 16:23:31
 * @FilePath: /agent-cli/src/ui/app.jsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import React, { useState, useCallback, useRef, useEffect } from "react";
import { Box, Text, useApp } from "ink";
import { TextInput } from "./text-input.jsx";
import { StatusBar } from './status-bar.jsx'
import { Messages } from './messages.jsx'
import { ApiClient } from "../api/client.js";
import { createUserMessage } from '../core/message.js'
export default function App({ config: initialConfig, resumeSessionId }) {
  const { exit } = useApp()
  const [config, setConfig] = useState(initialConfig);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mcpConnected, setMcpConnected] = useState([]);
  const [tokenUsage, setTokenUsage] = useState(0);
  const [messages, setMessages] = useState([])
  const [streamingText, setStreamingText] = useState('')
  const clientRef = useRef(null);

  useEffect(() => {
    clientRef.current = new ApiClient(config);

    return () => {
      mcpRef.current.disconnectAll();
    };
  }, []);

  useEffect( () => {
    clientRef.current = new ApiClient(config);
  }, [config.model]);
  const handleSubmit = useCallback(async (input) => {
     //退出
    if (input === '/exit') {
      exit()
      return
    }

    const userMessage = createUserMessage(input)
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setIsProcessing(true)
     //加载系统提示
    let systemPrompt = '';
     try {
       const { readFile } = await import('fs/promises')
       const { resolve } = await import('path')
       const { fileURLToPath } = await import('url')
       systemPrompt = await readFile(
         resolve(fileURLToPath(import.meta.url), '../../prompts/system.md'),
         'utf-8',
       )
     } catch (error) {}
    try {
      const result = await runQuery(
        clientRef.current,
        messagesToProcess,
        systemPrompt,
        {
          onTextDelta(text) {
            setStreamingText(prev => prev + text)
          },
          onToolStart() { },
          onToolResult() { },
          onError(error) {
            setStreamingText(prev => prev + `\nError: ${error.message}`)
          },
        },
      )

      setMessages(result)
   
    } catch (err) {
      setStreamingText(`Error: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setIsProcessing(false)
    }
    setStreamingText('')
   
  }, []);
  return (
    <Box flexDirection="column" height="100%">
      <Box flexDirection="column" flexGrow={1} overflowY="hidden" padding={1}>
        <Text color="magenta" bold>
          XIXI Code
        </Text>
        <Text dimColor>
          Model: {config.model}
          {mcpConnected.length > 0 && ` | MCP: ${mcpConnected.join(', ')}`}
          {' | /help for commands'}
        </Text>
        <Text> </Text>
        <Messages messages={messages} />
      </Box>
      <StatusBar
        model={config.model}
        tokenUsage={tokenUsage}
        contextWindow={config.contextWindow}
        isThinking={isProcessing}
      />
      <TextInput onSubmit={handleSubmit} isProcessing={isProcessing} />
    </Box>
  );
}
