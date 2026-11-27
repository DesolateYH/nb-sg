/**
 * 对话重音 —— 每人说话会咬重的几个词，纯数据。
 *
 * ⚠ 重音词 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const EMPHASIS: Record<string, string[]> = {
  huolang: ['明码标价', '童叟无欺', '新货'],
  tiejiang: ['好铁', '炉火', '材料'],
  xuanshangpai: ['告示', '白纸黑字', '当心'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 重音词表（副本），未知给空 */
export function emphasisOf(id: unknown): string[] {
  if (!isNpc(id) || !EMPHASIS[id]) return []
  return EMPHASIS[id].slice()
}

/** 词在表中的下标，未知给 -1 */
export function emphasisIndex(id: unknown, word: unknown): number {
  if (typeof word !== 'string') return -1
  return emphasisOf(id).indexOf(word)
}

/** 是否重读某词 */
export function isEmphasized(id: unknown, word: unknown): boolean {
  return emphasisIndex(id, word) >= 0
}

/** 重音词（同 emphasisOf） */
export function emphasisWords(id: unknown): string[] {
  return emphasisOf(id)
}

/** 一行可读，未知给空串 */
export function emphasisLine(id: unknown): string {
  const words = emphasisOf(id)
  return words.length ? `重读：${words.join('、')}` : ''
}
