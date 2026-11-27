/**
 * 昵称净化：复用 protocol.sanitizeChat 并截到昵称上限。
 */
import { sanitizeChat } from '../protocol'
import { NICKNAME_MAX } from '../constants'

export function nameGuide(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return sanitizeChat(raw).slice(0, NICKNAME_MAX)
}
