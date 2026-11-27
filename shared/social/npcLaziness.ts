/**
 * NPC 懒散 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Laziness {
  text: string
  level: number
}

export const LAZINESSES: Record<string, Laziness> = {
  huolang: { text: '日上三竿才开摊。', level: 7 },
  tiejiang: { text: '炉子常常封着火。', level: 8 },
  xuanshangpai: { text: '告示好几天不换。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Laziness | null => {
  if (!isNpc(id) || !LAZINESSES[id]) return null
  return { ...LAZINESSES[id] }
}

/** 懒散（副本），未知给 null */
export function lazinessOf(id: unknown): Laziness | null { return find(id) }
/** 文字，未知给空串 */
export function lazinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function lazinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isLazyType(id: unknown): boolean { return lazinessLevel(id) >= 6 }
/** 全部 NPC id */
export function lazinessIds(): string[] { return Object.keys(LAZINESSES) }
