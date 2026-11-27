/**
 * NPC 心情缘由 —— 每种情绪背后的一句解释，纯数据。
 *
 * ⚠ 缘由文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export const REASONS: Record<string, Record<string, string>> = {
  huolang: {
    happy: '今天卖了好几件货。',
    angry: '有人赊账不还。',
    sad: '老主顾好久没来了。',
  },
  tiejiang: {
    happy: '炉温正好，铁打得顺。',
    angry: '有人嫌他打的铁软。',
    sad: '想起旧道那次塌方。',
  },
  xuanshangpai: {
    happy: '告示上的字今天没被风吹歪。',
    angry: '有人把木牌碰倒了。',
    sad: '碑上那几个字还是没认出来。',
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, mood: unknown): string => {
  if (!isNpc(id) || typeof mood !== 'string') return ''
  const table = REASONS[id]
  return table && Object.prototype.hasOwnProperty.call(table, mood) ? table[mood] : ''
}

/** 心情缘由，未知给空串 */
export function reasonOf(id: unknown, mood: unknown): string {
  return find(id, mood)
}

/** 该 NPC 的心情档 */
export function reasonMoods(id: unknown): string[] {
  if (!isNpc(id) || !REASONS[id]) return []
  return Object.keys(REASONS[id])
}

/** 缘由档数 */
export function reasonCount(id: unknown): number {
  return reasonMoods(id).length
}

/** 是否某人的缘由文字 */
export function isReason(id: unknown, text: unknown): boolean {
  if (typeof text !== 'string') return false
  return reasonMoods(id).some((m) => find(id, m) === text)
}

/** 一行可读，未知给空串 */
export function reasonLine(id: unknown, mood: unknown): string {
  const text = find(id, mood)
  return text ? `因为：${text}` : ''
}
