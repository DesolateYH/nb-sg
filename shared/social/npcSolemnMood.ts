/**
 * NPC 肃穆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SolemnMood {
  text: string
  level: number
}

export const SOLEMNMOODS: Record<string, SolemnMood> = {
  huolang: { text: '开摊前先整衣冠。', level: 9 },
  tiejiang: { text: '炉前不说笑。', level: 8 },
  xuanshangpai: { text: '念碑文先肃立。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SolemnMood | null => {
  if (!isNpc(id) || !SOLEMNMOODS[id]) return null
  return { ...SOLEMNMOODS[id] }
}

/** 肃穆（副本），未知给 null */
export function solemnMoodOf(id: unknown): SolemnMood | null { return find(id) }
/** 文字，未知给空串 */
export function solemnMoodLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function solemnMoodLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSolemnMood(id: unknown): boolean { return solemnMoodLevel(id) >= 7 }
/** 全部 NPC id */
export function solemnMoodIds(): string[] { return Object.keys(SOLEMNMOODS) }
