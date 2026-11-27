/**
 * NPC 信赖他人 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Trustfulness {
  text: string
  level: number
}

export const TRUSTFULNESSES: Record<string, Trustfulness> = {
  huolang: { text: '人说什么都先信。', level: 8 },
  tiejiang: { text: '料拿来就上炉。', level: 5 },
  xuanshangpai: { text: '告示写着就算数。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Trustfulness | null => {
  if (!isNpc(id) || !TRUSTFULNESSES[id]) return null
  return { ...TRUSTFULNESSES[id] }
}

/** 信赖他人（副本），未知给 null */
export function trustfulnessOf(id: unknown): Trustfulness | null { return find(id) }
/** 文字，未知给空串 */
export function trustfulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function trustfulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTrustful(id: unknown): boolean { return trustfulnessLevel(id) >= 6 }
/** 全部 NPC id */
export function trustfulnessIds(): string[] { return Object.keys(TRUSTFULNESSES) }
