/**
 * NPC 软肋 —— 由性格派生最怕的事，纯数据。
 *
 * ⚠ 词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export const FEARS: Record<string, string> = {
  '精明爽朗': '怕被人说算错账。',
  '沉稳寡言': '怕听见有人在旧道出事。',
  '絮叨热心': '怕夜里风把木牌上的字吹没。',
}

const find = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** 性格对应的软肋，未知给空串 */
export function fearByTemperament(temp: unknown): string {
  if (typeof temp !== 'string' || !Object.prototype.hasOwnProperty.call(FEARS, temp)) return ''
  return FEARS[temp]
}

/** NPC 的软肋，未知给空串 */
export function fearOf(id: unknown): string {
  const p = find(id)
  return p ? fearByTemperament(p.temperament) : ''
}

/** 是否某人的软肋 */
export function isFear(id: unknown, fear: unknown): boolean {
  return typeof fear === 'string' && fearOf(id) === fear
}

/** 软肋条数（有则 1），未知给 0 */
export function fearCount(id: unknown): number {
  return fearOf(id) ? 1 : 0
}

/** 一行可读，未知给空串 */
export function fearLine(id: unknown): string {
  const fear = fearOf(id)
  return fear ? `最怕：${fear}` : ''
}
