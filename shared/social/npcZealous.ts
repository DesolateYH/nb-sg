/**
 * NPC 热忱 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Zealous {
  text: string
  level: number
}

export const ZEALOUSSES: Record<string, Zealous> = {
  huolang: { text: '见人就来劲。', level: 9 },
  tiejiang: { text: '炉火越旺越兴奋。', level: 6 },
  xuanshangpai: { text: '告示一有新就跑着贴。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Zealous | null => {
  if (!isNpc(id) || !ZEALOUSSES[id]) return null
  return { ...ZEALOUSSES[id] }
}

/** 热忱（副本），未知给 null */
export function zealousOf(id: unknown): Zealous | null { return find(id) }
/** 文字，未知给空串 */
export function zealousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function zealousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isZealous(id: unknown): boolean { return zealousLevel(id) >= 7 }
/** 全部 NPC id */
export function zealousIds(): string[] { return Object.keys(ZEALOUSSES) }
