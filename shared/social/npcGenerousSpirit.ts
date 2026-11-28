/**
 * NPC 大度 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GenerousSpirit {
  text: string
  level: number
}

export const GENEROUSSPIRITS: Record<string, GenerousSpirit> = {
  huolang: { text: '被压了价也一笑。', level: 9 },
  tiejiang: { text: '料被说差也当没听见。', level: 7 },
  xuanshangpai: { text: '告示被人改了重贴就是。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GenerousSpirit | null => {
  if (!isNpc(id) || !GENEROUSSPIRITS[id]) return null
  return { ...GENEROUSSPIRITS[id] }
}

/** 大度（副本），未知给 null */
export function generousSpiritOf(id: unknown): GenerousSpirit | null { return find(id) }
/** 文字，未知给空串 */
export function generousSpiritLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function generousSpiritLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isGenerousSpirit(id: unknown): boolean { return generousSpiritLevel(id) >= 7 }
/** 全部 NPC id */
export function generousSpiritIds(): string[] { return Object.keys(GENEROUSSPIRITS) }
