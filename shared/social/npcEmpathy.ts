/**
 * NPC 同理心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Empathy {
  text: string
  level: number
}

export const EMPATHIES: Record<string, Empathy> = {
  huolang: { text: '听你说完才接话。', level: 9 },
  tiejiang: { text: '看你疲惫就停锤。', level: 6 },
  xuanshangpai: { text: '告示写着难处就念慢些。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Empathy | null => {
  if (!isNpc(id) || !EMPATHIES[id]) return null
  return { ...EMPATHIES[id] }
}

/** 同理心（副本），未知给 null */
export function empathyOf(id: unknown): Empathy | null { return find(id) }
/** 文字，未知给空串 */
export function empathyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function empathyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isEmpathetic(id: unknown): boolean { return empathyLevel(id) >= 7 }
/** 全部 NPC id */
export function empathyIds(): string[] { return Object.keys(EMPATHIES) }
