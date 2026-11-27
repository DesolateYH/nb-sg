/**
 * NPC 憾事 —— 由籍贯派生的一桩旧憾，纯数据。
 *
 * ⚠ 词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export const REGRETS: Record<string, string> = {
  '巴郡': '没能跟父亲把最后一趟货走完。',
  '乱石岗': '当年没拦住同行往旧道深处走。',
  '残碑林': '碑上有几个字到老也没认出来。',
}

const find = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** 籍贯对应的憾事，未知给空串 */
export function regretByOrigin(origin: unknown): string {
  if (typeof origin !== 'string' || !Object.prototype.hasOwnProperty.call(REGRETS, origin)) return ''
  return REGRETS[origin]
}

/** NPC 的憾事，未知给空串 */
export function regretOf(id: unknown): string {
  const p = find(id)
  return p ? regretByOrigin(p.origin) : ''
}

/** 是否某人的憾事 */
export function isRegret(id: unknown, text: unknown): boolean {
  return typeof text === 'string' && regretOf(id) === text
}

/** 憾事条数（有则 1） */
export function regretCount(id: unknown): number {
  return regretOf(id) ? 1 : 0
}

/** 一行可读，未知给空串 */
export function regretLine(id: unknown): string {
  const text = regretOf(id)
  return text ? `憾事：${text}` : ''
}
