/**
 * NPC 淡然 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Zen {
  text: string
  level: number
}

export const ZENS: Record<string, Zen> = {
  huolang: { text: '赚赔都不动声色。', level: 9 },
  tiejiang: { text: '炉火旺也慢慢打。', level: 8 },
  xuanshangpai: { text: '告示念完就放下。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Zen | null => {
  if (!isNpc(id) || !ZENS[id]) return null
  return { ...ZENS[id] }
}

/** 淡然（副本），未知给 null */
export function zenOf(id: unknown): Zen | null { return find(id) }
/** 文字，未知给空串 */
export function zenLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function zenLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isZen(id: unknown): boolean { return zenLevel(id) >= 7 }
/** 全部 NPC id */
export function zenIds(): string[] { return Object.keys(ZENS) }
