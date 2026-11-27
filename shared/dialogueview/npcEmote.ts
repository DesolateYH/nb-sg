/**
 * NPC 表情 —— 各种心情下的面部神态，纯数据。
 *
 * ⚠ 神态文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const EMOTES: Record<string, Record<string, string>> = {
  huolang: { calm: '笑眯眯的', happy: '眼睛弯成缝', angry: '嘴角往下撇' },
  tiejiang: { calm: '面无表情', happy: '眼角松了松', angry: '眉头拧成疙瘩' },
  xuanshangpai: { calm: '眯着眼', happy: '咧嘴笑', angry: '嘴唇抿成一条线' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, mood: unknown): string => {
  if (!isNpc(id) || typeof mood !== 'string') return ''
  const table = EMOTES[id]
  return table && Object.prototype.hasOwnProperty.call(table, mood) ? table[mood] : ''
}

/** 神态，未知给空串 */
export function emoteOf(id: unknown, mood: unknown): string {
  return find(id, mood)
}

/** 是否在笑（happy 档） */
export function isSmiling(id: unknown, mood: unknown): boolean {
  return mood === 'happy' && find(id, mood) !== ''
}

/** 该 NPC 的心情档 */
export function emoteMoods(id: unknown): string[] {
  if (!isNpc(id) || !EMOTES[id]) return []
  return Object.keys(EMOTES[id])
}

/** 一行可读，未知给空串 */
export function emoteLine(id: unknown, mood: unknown): string {
  const text = find(id, mood)
  return text ? `${id}：${text}` : ''
}
