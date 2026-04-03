/*
 * @Author: coderxixi 976344695@qq.com
 * @Date: 2026-04-02 15:44:37
 * @LastEditors: coderxixi 976344695@qq.com
 * @LastEditTime: 2026-04-02 15:44:45
 * @FilePath: /agent-cli/src/api/tokens.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
export function estimateTokens(text) {
  return Math.ceil(text.length / 3.5)
}

export function estimateMessageTokens(
  messages,
) {
  let total = 0
  for (const msg of messages) {
    if (typeof msg.content === 'string') {
      total += estimateTokens(msg.content)
    } else if (Array.isArray(msg.content)) {
      for (const block of msg.content) {
        if ('text' in block && typeof block.text === 'string') {
          total += estimateTokens(block.text)
        } else if ('content' in block && typeof block.content === 'string') {
          total += estimateTokens(block.content)
        } else if ('input' in block) {
          total += estimateTokens(JSON.stringify(block.input ?? {}))
        }
        if ('name' in block && typeof block.name === 'string') {
          total += estimateTokens(block.name)
        }
      }
    }
  }
  return total
}
