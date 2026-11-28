/**
 * 对话音量 —— 不同心情下 NPC 说话的音量档，纯数据。
 *
 * ⚠ 音量数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const VOLUMES: Record<string, Record<string, number>> = {
  huolang: { quiet: 1, calm: 2, angry: 4 },
  tiejiang: { quiet: 1, calm: 2, angry: 5 },
  xuanshangpai: { quiet: 2, calm: 3, angry: 4 },
}

const TEXT: Record<string, string> = {
  quiet: '压着嗓子',
  calm: '不紧不慢',
  angry: '拔高了嗓门',
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, mood: unknown): number => {
  if (!isNpc(id) || typeof mood !== 'string') return 0
  const table = VOLUMES[id]
  return table && Object.prototype.hasOwnProperty.call(table, mood) ? table[mood] : 0
}

/** 音量数值，未知给 0 */
export function volumeOf(id: unknown, mood: unknown): number {
  return find(id, mood)
}

/** 音量档与 volumeOf 同值 */
export function volumeLevel(id: unknown, mood: unknown): number {
  return find(id, mood)
}

/** 音量说明，未知给空串 */
export function volumeText(id: unknown, mood: unknown): string {
  if (!isNpc(id) || typeof mood !== 'string') return ''
  return Object.prototype.hasOwnProperty.call(TEXT, mood) ? TEXT[mood] : ''
}

/** 是否在喊 */
export function isShout(id: unknown, mood: unknown): boolean {
  return find(id, mood) >= 4
}

/** 该 NPC 的心情档 */
export function volumeMoods(id: unknown): string[] {
  if (!isNpc(id) || !VOLUMES[id]) return []
  return Object.keys(VOLUMES[id])
}
