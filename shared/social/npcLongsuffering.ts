/**
 * NPC 耐心忍受 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Longsuffering {
  text: string
  level: number
}

export const LONGSUFFERINGS: Record<string, Longsuffering> = {
  huolang: { text: '客讲半天也不打断。', level: 9 },
  tiejiang: { text: '料反复试也不烦。', level: 8 },
  xuanshangpai: { text: '告示念错也重来。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Longsuffering | null => {
  if (!isNpc(id) || !LONGSUFFERINGS[id]) return null
  return { ...LONGSUFFERINGS[id] }
}

/** 耐心忍受（副本），未知给 null */
export function longsufferingOf(id: unknown): Longsuffering | null { return find(id) }
/** 文字，未知给空串 */
export function longsufferingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function longsufferingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isLongsuffering(id: unknown): boolean { return longsufferingLevel(id) >= 7 }
/** 全部 NPC id */
export function longsufferingIds(): string[] { return Object.keys(LONGSUFFERINGS) }
