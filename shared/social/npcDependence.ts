/**
 * NPC 依赖 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Dependence {
  text: string
  level: number
}

export const DEPENDENCES: Record<string, Dependence> = {
  huolang: { text: '没帮手就开不了摊。', level: 7 },
  tiejiang: { text: '料要人送才肯打。', level: 8 },
  xuanshangpai: { text: '告示要人念才看得懂。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Dependence | null => {
  if (!isNpc(id) || !DEPENDENCES[id]) return null
  return { ...DEPENDENCES[id] }
}

/** 依赖（副本），未知给 null */
export function dependenceOf(id: unknown): Dependence | null { return find(id) }
/** 文字，未知给空串 */
export function dependenceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dependenceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDependent(id: unknown): boolean { return dependenceLevel(id) >= 6 }
/** 全部 NPC id */
export function dependenceIds(): string[] { return Object.keys(DEPENDENCES) }
