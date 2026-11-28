/**
 * NPC 背信 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Treacherous {
  text: string
  level: number
}

export const TREACHEROUSSES: Record<string, Treacherous> = {
  huolang: { text: '熟客也照坑。', level: 8 },
  tiejiang: { text: '师父的东西也偷。', level: 9 },
  xuanshangpai: { text: '告示说一套做一套。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Treacherous | null => {
  if (!isNpc(id) || !TREACHEROUSSES[id]) return null
  return { ...TREACHEROUSSES[id] }
}

/** 背信（副本），未知给 null */
export function treacherousOf(id: unknown): Treacherous | null { return find(id) }
/** 文字，未知给空串 */
export function treacherousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function treacherousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTreacherous(id: unknown): boolean { return treacherousLevel(id) >= 6 }
/** 全部 NPC id */
export function treacherousIds(): string[] { return Object.keys(TREACHEROUSSES) }
