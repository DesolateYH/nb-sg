/**
 * NPC 摇摆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Wavering {
  text: string
  level: number
}

export const WAVERINGS: Record<string, Wavering> = {
  huolang: { text: '价定了又改。', level: 8 },
  tiejiang: { text: '料选了又换。', level: 7 },
  xuanshangpai: { text: '告示接了又后悔。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Wavering | null => {
  if (!isNpc(id) || !WAVERINGS[id]) return null
  return { ...WAVERINGS[id] }
}

/** 摇摆（副本），未知给 null */
export function waveringOf(id: unknown): Wavering | null { return find(id) }
/** 文字，未知给空串 */
export function waveringLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function waveringLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isWavering(id: unknown): boolean { return waveringLevel(id) >= 6 }
/** 全部 NPC id */
export function waveringIds(): string[] { return Object.keys(WAVERINGS) }
