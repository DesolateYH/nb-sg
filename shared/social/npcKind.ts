/**
 * NPC 善良 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Kind {
  text: string
  level: number
}

export const KINDS: Record<string, Kind> = {
  huolang: { text: '见人难就搭手。', level: 9 },
  tiejiang: { text: '学徒失手不骂。', level: 6 },
  xuanshangpai: { text: '告示上的苦处多念两句。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Kind | null => {
  if (!isNpc(id) || !KINDS[id]) return null
  return { ...KINDS[id] }
}

/** 善良（副本），未知给 null */
export function kindOf(id: unknown): Kind | null { return find(id) }
/** 文字，未知给空串 */
export function kindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function kindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isKind(id: unknown): boolean { return kindLevel(id) >= 7 }
/** 全部 NPC id */
export function kindIds(): string[] { return Object.keys(KINDS) }
