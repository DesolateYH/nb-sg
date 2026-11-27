/**
 * NPC 报复心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vindictive {
  text: string
  level: number
}

export const VINDICTIVES: Record<string, Vindictive> = {
  huolang: { text: '记着每一笔旧账。', level: 8 },
  tiejiang: { text: '料被说差就找茬。', level: 9 },
  xuanshangpai: { text: '告示被改就追到底。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vindictive | null => {
  if (!isNpc(id) || !VINDICTIVES[id]) return null
  return { ...VINDICTIVES[id] }
}

/** 报复心（副本），未知给 null */
export function vindictiveOf(id: unknown): Vindictive | null { return find(id) }
/** 文字，未知给空串 */
export function vindictiveLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function vindictiveLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isVindictive(id: unknown): boolean { return vindictiveLevel(id) >= 6 }
/** 全部 NPC id */
export function vindictiveIds(): string[] { return Object.keys(VINDICTIVES) }
