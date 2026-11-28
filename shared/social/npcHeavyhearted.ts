/**
 * NPC 沉重 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Heavyhearted {
  text: string
  level: number
}

export const HEAVYHEARTEDS: Record<string, Heavyhearted> = {
  huolang: { text: '一整天没笑脸。', level: 8 },
  tiejiang: { text: '锤子敲得沉。', level: 9 },
  xuanshangpai: { text: '告示念得像念经。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Heavyhearted | null => {
  if (!isNpc(id) || !HEAVYHEARTEDS[id]) return null
  return { ...HEAVYHEARTEDS[id] }
}

/** 沉重（副本），未知给 null */
export function heavyheartedOf(id: unknown): Heavyhearted | null { return find(id) }
/** 文字，未知给空串 */
export function heavyheartedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function heavyheartedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isHeavyhearted(id: unknown): boolean { return heavyheartedLevel(id) >= 6 }
/** 全部 NPC id */
export function heavyheartedIds(): string[] { return Object.keys(HEAVYHEARTEDS) }
