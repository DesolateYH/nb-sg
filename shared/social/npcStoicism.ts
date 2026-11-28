/**
 * NPC 坚忍 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Stoicism {
  text: string
  level: number
}

export const STOICISMS: Record<string, Stoicism> = {
  huolang: { text: '亏了钱也不皱眉。', level: 9 },
  tiejiang: { text: '锤子烫手也不吭声。', level: 8 },
  xuanshangpai: { text: '告示被风吹跑也不恼。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Stoicism | null => {
  if (!isNpc(id) || !STOICISMS[id]) return null
  return { ...STOICISMS[id] }
}

/** 坚忍（副本），未知给 null */
export function stoicismOf(id: unknown): Stoicism | null { return find(id) }
/** 文字，未知给空串 */
export function stoicismLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function stoicismLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isStoic(id: unknown): boolean { return stoicismLevel(id) >= 7 }
/** 全部 NPC id */
export function stoicismIds(): string[] { return Object.keys(STOICISMS) }
