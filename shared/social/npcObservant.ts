/**
 * NPC 细心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Observant {
  text: string
  level: number
}

export const OBSERVANTS: Record<string, Observant> = {
  huolang: { text: '一眼看出你换了新衣。', level: 9 },
  tiejiang: { text: '听锤声就知道料好不好。', level: 8 },
  xuanshangpai: { text: '告示少个字都看得出。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Observant | null => {
  if (!isNpc(id) || !OBSERVANTS[id]) return null
  return { ...OBSERVANTS[id] }
}

/** 细心（副本），未知给 null */
export function observantOf(id: unknown): Observant | null { return find(id) }
/** 文字，未知给空串 */
export function observantLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function observantLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isObservant(id: unknown): boolean { return observantLevel(id) >= 7 }
/** 全部 NPC id */
export function observantIds(): string[] { return Object.keys(OBSERVANTS) }
