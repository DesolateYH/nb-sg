/**
 * NPC 健忘 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Forgetfulness {
  text: string
  level: number
}

export const FORGETFULNESSES: Record<string, Forgetfulness> = {
  huolang: { text: '刚定的价就忘。', level: 7 },
  tiejiang: { text: '锤子放哪儿转头就找。', level: 8 },
  xuanshangpai: { text: '告示贴了转头忘。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Forgetfulness | null => {
  if (!isNpc(id) || !FORGETFULNESSES[id]) return null
  return { ...FORGETFULNESSES[id] }
}

/** 健忘（副本），未知给 null */
export function forgetfulnessOf(id: unknown): Forgetfulness | null { return find(id) }
/** 文字，未知给空串 */
export function forgetfulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function forgetfulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isForgetful(id: unknown): boolean { return forgetfulnessLevel(id) >= 6 }
/** 全部 NPC id */
export function forgetfulnessIds(): string[] { return Object.keys(FORGETFULNESSES) }
