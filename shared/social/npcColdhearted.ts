/**
 * NPC 冷心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Coldhearted {
  text: string
  level: number
}

export const COLDHEARTEDS: Record<string, Coldhearted> = {
  huolang: { text: '事不关己高高挂起。', level: 8 },
  tiejiang: { text: '炉边冻着也不管。', level: 9 },
  xuanshangpai: { text: '告示上写着苦处也当没看见。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Coldhearted | null => {
  if (!isNpc(id) || !COLDHEARTEDS[id]) return null
  return { ...COLDHEARTEDS[id] }
}

/** 冷心（副本），未知给 null */
export function coldheartedOf(id: unknown): Coldhearted | null { return find(id) }
/** 文字，未知给空串 */
export function coldheartedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function coldheartedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isColdhearted(id: unknown): boolean { return coldheartedLevel(id) >= 6 }
/** 全部 NPC id */
export function coldheartedIds(): string[] { return Object.keys(COLDHEARTEDS) }
