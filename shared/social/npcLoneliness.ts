/**
 * NPC 孤独 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Loneliness {
  text: string
  level: number
}

export const LONELINESSES: Record<string, Loneliness> = {
  huolang: { text: '收摊后一个人坐着。', level: 3 },
  tiejiang: { text: '炉火灭了也不点。', level: 8 },
  xuanshangpai: { text: '碑林里没人说话。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Loneliness | null => {
  if (!isNpc(id) || !LONELINESSES[id]) return null
  return { ...LONELINESSES[id] }
}

/** 孤独（副本），未知给 null */
export function lonelinessOf(id: unknown): Loneliness | null { return find(id) }
/** 文字，未知给空串 */
export function lonelinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function lonelinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isLonely(id: unknown): boolean { return lonelinessLevel(id) >= 6 }
/** 全部 NPC id */
export function lonelinessIds(): string[] { return Object.keys(LONELINESSES) }
