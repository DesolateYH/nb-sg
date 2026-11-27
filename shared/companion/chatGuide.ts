/**
 * 聊天字数读数：当前长度、上限与是否可发送。
 */
import { CHAT_MAX_LEN } from '../constants'

export function chatGuide(text: unknown) {
  if (typeof text !== 'string') return { len: 0, limit: CHAT_MAX_LEN, ok: false }
  return { len: text.length, limit: CHAT_MAX_LEN, ok: text.length > 0 && text.length <= CHAT_MAX_LEN }
}
