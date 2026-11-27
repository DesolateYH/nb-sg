/**
 * NPC 谨慎小心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Circumspect {
  text: string
  level: number
}

export const CIRCUMSPECTS: Record<string, Circumspect> = {
  huolang: { text: '每一步都先想好。', level: 8 },
  tiejiang: { text: '料要敲三遍。', level: 9 },
  xuanshangpai: { text: '告示要核对三遍。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Circumspect | null => {
  if (!isNpc(id) || !CIRCUMSPECTS[id]) return null
  return { ...CIRCUMSPECTS[id] }
}

/** 谨慎小心（副本），未知给 null */
export function circumspectOf(id: unknown): Circumspect | null { return find(id) }
/** 文字，未知给空串 */
export function circumspectLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function circumspectLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCircumspect(id: unknown): boolean { return circumspectLevel(id) >= 6 }
/** 全部 NPC id */
export function circumspectIds(): string[] { return Object.keys(CIRCUMSPECTS) }
