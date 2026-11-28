/**
 * NPC 侠义 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Chivalrous {
  text: string
  level: number
}

export const CHIVALROUSSES: Record<string, Chivalrous> = {
  huolang: { text: '见不平就出头。', level: 9 },
  tiejiang: { text: '好料先让给弱者。', level: 6 },
  xuanshangpai: { text: '告示上的难事主动接。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Chivalrous | null => {
  if (!isNpc(id) || !CHIVALROUSSES[id]) return null
  return { ...CHIVALROUSSES[id] }
}

/** 侠义（副本），未知给 null */
export function chivalrousOf(id: unknown): Chivalrous | null { return find(id) }
/** 文字，未知给空串 */
export function chivalrousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function chivalrousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isChivalrous(id: unknown): boolean { return chivalrousLevel(id) >= 7 }
/** 全部 NPC id */
export function chivalrousIds(): string[] { return Object.keys(CHIVALROUSSES) }
