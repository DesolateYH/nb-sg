/**
 * NPC 善意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Benevolence {
  text: string
  level: number
}

export const BENEVOLENCES: Record<string, Benevolence> = {
  huolang: { text: '常给路过的旅人递水。', level: 9 },
  tiejiang: { text: '好料先让给学徒。', level: 7 },
  xuanshangpai: { text: '告示上会加一句提醒。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Benevolence | null => {
  if (!isNpc(id) || !BENEVOLENCES[id]) return null
  return { ...BENEVOLENCES[id] }
}

/** 善意（副本），未知给 null */
export function benevolenceOf(id: unknown): Benevolence | null { return find(id) }
/** 文字，未知给空串 */
export function benevolenceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function benevolenceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isBenevolent(id: unknown): boolean { return benevolenceLevel(id) >= 6 }
/** 全部 NPC id */
export function benevolenceIds(): string[] { return Object.keys(BENEVOLENCES) }
