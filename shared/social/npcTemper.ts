/**
 * NPC 火爆脾气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Temper {
  text: string
  level: number
}

export const TEMPERS: Record<string, Temper> = {
  huolang: { text: '一言不合就拍摊子。', level: 8 },
  tiejiang: { text: '锤子往炉沿一摔。', level: 9 },
  xuanshangpai: { text: '告示贴歪就重贴一遍。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Temper | null => {
  if (!isNpc(id) || !TEMPERS[id]) return null
  return { ...TEMPERS[id] }
}

/** 火爆脾气（副本），未知给 null */
export function temperOf(id: unknown): Temper | null { return find(id) }
/** 文字，未知给空串 */
export function temperLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function temperLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHotTempered(id: unknown): boolean { return temperLevel(id) >= 7 }
/** 全部 NPC id */
export function temperIds(): string[] { return Object.keys(TEMPERS) }
