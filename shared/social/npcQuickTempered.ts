/**
 * NPC 急躁 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface QuickTempered {
  text: string
  level: number
}

export const QUICKTEMPEREDS: Record<string, QuickTempered> = {
  huolang: { text: '价没谈拢就收摊。', level: 9 },
  tiejiang: { text: '料不好就摔锤。', level: 8 },
  xuanshangpai: { text: '告示念错就撕。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): QuickTempered | null => {
  if (!isNpc(id) || !QUICKTEMPEREDS[id]) return null
  return { ...QUICKTEMPEREDS[id] }
}

/** 急躁（副本），未知给 null */
export function quickTemperedOf(id: unknown): QuickTempered | null { return find(id) }
/** 文字，未知给空串 */
export function quickTemperedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function quickTemperedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isQuickTempered(id: unknown): boolean { return quickTemperedLevel(id) >= 7 }
/** 全部 NPC id */
export function quickTemperedIds(): string[] { return Object.keys(QUICKTEMPEREDS) }
