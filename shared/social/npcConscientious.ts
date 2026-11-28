/**
 * NPC 良心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Conscientious {
  text: string
  level: number
}

export const CONSCIENTIOUSSES: Record<string, Conscientious> = {
  huolang: { text: '少收了钱也退回去。', level: 9 },
  tiejiang: { text: '料有暗伤先说明。', level: 8 },
  xuanshangpai: { text: '告示写错主动更正。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Conscientious | null => {
  if (!isNpc(id) || !CONSCIENTIOUSSES[id]) return null
  return { ...CONSCIENTIOUSSES[id] }
}

/** 良心（副本），未知给 null */
export function conscientiousOf(id: unknown): Conscientious | null { return find(id) }
/** 文字，未知给空串 */
export function conscientiousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function conscientiousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isConscientious(id: unknown): boolean { return conscientiousLevel(id) >= 7 }
/** 全部 NPC id */
export function conscientiousIds(): string[] { return Object.keys(CONSCIENTIOUSSES) }
