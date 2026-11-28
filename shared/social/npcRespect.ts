/**
 * NPC 敬重 —— 对你肃然起敬时的样子，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Respect {
  text: string
  level: number
}

export const RESPECTS: Record<string, Respect> = {
  huolang: { text: '收了秤，正经拱了拱手。', level: 5 },
  tiejiang: { text: '难得地把锤子放下，看你一眼。', level: 8 },
  xuanshangpai: { text: '把告示卷起来，给你让座。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Respect | null => {
  if (!isNpc(id) || !RESPECTS[id]) return null
  return { ...RESPECTS[id] }
}

/** 敬重表现（副本），未知给 null */
export function respectOf(id: unknown): Respect | null {
  return find(id)
}

/** 表现文字，未知给空串 */
export function respectLine(id: unknown): string {
  const r = find(id)
  return r ? r.text : ''
}

/** 敬重程度，未知给 0 */
export function respectLevel(id: unknown): number {
  const r = find(id)
  return r ? r.level : 0
}

/** 是否由衷敬重（>=7） */
export function isDeepRespect(id: unknown): boolean {
  return respectLevel(id) >= 7
}

/** 全部 NPC id */
export function respectIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
