/**
 * NPC 拖拉 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Tardy {
  text: string
  level: number
}

export const TARDIES: Record<string, Tardy> = {
  huolang: { text: '说开摊总晚半刻。', level: 8 },
  tiejiang: { text: '活儿说好三天拖五天。', level: 7 },
  xuanshangpai: { text: '告示早该换了还没换。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Tardy | null => {
  if (!isNpc(id) || !TARDIES[id]) return null
  return { ...TARDIES[id] }
}

/** 拖拉（副本），未知给 null */
export function tardyOf(id: unknown): Tardy | null { return find(id) }
/** 文字，未知给空串 */
export function tardyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function tardyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTardy(id: unknown): boolean { return tardyLevel(id) >= 6 }
/** 全部 NPC id */
export function tardyIds(): string[] { return Object.keys(TARDIES) }
