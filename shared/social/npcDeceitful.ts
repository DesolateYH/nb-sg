/**
 * NPC 欺瞒 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Deceitful {
  text: string
  level: number
}

export const DECEITFULS: Record<string, Deceitful> = {
  huolang: { text: '秤上做手脚。', level: 8 },
  tiejiang: { text: '料有暗伤不提。', level: 9 },
  xuanshangpai: { text: '告示挑好听的念。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Deceitful | null => {
  if (!isNpc(id) || !DECEITFULS[id]) return null
  return { ...DECEITFULS[id] }
}

/** 欺瞒（副本），未知给 null */
export function deceitfulOf(id: unknown): Deceitful | null { return find(id) }
/** 文字，未知给空串 */
export function deceitfulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function deceitfulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDeceitful(id: unknown): boolean { return deceitfulLevel(id) >= 6 }
/** 全部 NPC id */
export function deceitfulIds(): string[] { return Object.keys(DECEITFULS) }
