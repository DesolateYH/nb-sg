/**
 * NPC 韧性 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Tenacity {
  text: string
  level: number
}

export const TENACITIES: Record<string, Tenacity> = {
  huolang: { text: '亏了本还照样开摊。', level: 9 },
  tiejiang: { text: '打废了重来不吭声。', level: 8 },
  xuanshangpai: { text: '告示被撕了重贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Tenacity | null => {
  if (!isNpc(id) || !TENACITIES[id]) return null
  return { ...TENACITIES[id] }
}

/** 韧性（副本），未知给 null */
export function tenacityOf(id: unknown): Tenacity | null { return find(id) }
/** 文字，未知给空串 */
export function tenacityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function tenacityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isTenacious(id: unknown): boolean { return tenacityLevel(id) >= 7 }
/** 全部 NPC id */
export function tenacityIds(): string[] { return Object.keys(TENACITIES) }
