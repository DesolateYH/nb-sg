/**
 * NPC 和气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Amiable {
  text: string
  level: number
}

export const AMIABLES: Record<string, Amiable> = {
  huolang: { text: '谁来都先笑。', level: 9 },
  tiejiang: { text: '炉边也跟人搭话。', level: 6 },
  xuanshangpai: { text: '告示念完还问需要什么。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Amiable | null => {
  if (!isNpc(id) || !AMIABLES[id]) return null
  return { ...AMIABLES[id] }
}

/** 和气（副本），未知给 null */
export function amiableOf(id: unknown): Amiable | null { return find(id) }
/** 文字，未知给空串 */
export function amiableLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function amiableLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAmiable(id: unknown): boolean { return amiableLevel(id) >= 7 }
/** 全部 NPC id */
export function amiableIds(): string[] { return Object.keys(AMIABLES) }
