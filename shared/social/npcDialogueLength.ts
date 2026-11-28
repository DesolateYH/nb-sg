/**
 * 对话长短 —— 心情不同，一句话说多长，纯数据。
 *
 * ⚠ 长度档 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const LENGTHS: Record<string, Record<string, number>> = {
  huolang: { calm: 2, happy: 3, angry: 4 },
  tiejiang: { calm: 1, happy: 2, angry: 5 },
  xuanshangpai: { calm: 3, happy: 4, angry: 5 },
}

const TEXT: Record<string, string> = {
  calm: '一两句带过', happy: '多说几句', angry: '连珠炮似的说',
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, mood: unknown): number => {
  if (!isNpc(id) || typeof mood !== 'string') return 0
  const table = LENGTHS[id]
  return table && Object.prototype.hasOwnProperty.call(table, mood) ? table[mood] : 0
}

/** 话长档，未知给 0 */
export function lengthOf(id: unknown, mood: unknown): number {
  return find(id, mood)
}

/** 话长的数值（同 lengthOf） */
export function lengthScore(id: unknown, mood: unknown): number {
  return find(id, mood)
}

/** 是否简短（<=2） */
export function isBrief(id: unknown, mood: unknown): boolean {
  const n = find(id, mood)
  return n > 0 && n <= 2
}

/** 长度说明，未知给空串 */
export function lengthText(id: unknown, mood: unknown): string {
  if (!isNpc(id) || typeof mood !== 'string') return ''
  return Object.prototype.hasOwnProperty.call(TEXT, mood) ? TEXT[mood] : ''
}

/** 该 NPC 的心情档 */
export function lengthMoods(id: unknown): string[] {
  if (!isNpc(id) || !LENGTHS[id]) return []
  return Object.keys(LENGTHS[id])
}
