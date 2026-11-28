/**
 * NPC 机变 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Resourceful {
  text: string
  level: number
}

export const RESOURCEFULS: Record<string, Resourceful> = {
  huolang: { text: '缺料也能想出替代。', level: 9 },
  tiejiang: { text: '炉子坏了自己修。', level: 7 },
  xuanshangpai: { text: '告示没了照样念。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Resourceful | null => {
  if (!isNpc(id) || !RESOURCEFULS[id]) return null
  return { ...RESOURCEFULS[id] }
}

/** 机变（副本），未知给 null */
export function resourcefulOf(id: unknown): Resourceful | null { return find(id) }
/** 文字，未知给空串 */
export function resourcefulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function resourcefulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isResourceful(id: unknown): boolean { return resourcefulLevel(id) >= 7 }
/** 全部 NPC id */
export function resourcefulIds(): string[] { return Object.keys(RESOURCEFULS) }
