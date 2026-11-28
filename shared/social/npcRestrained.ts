/**
 * NPC 克制 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Restrained {
  text: string
  level: number
}

export const RESTRAINEDS: Record<string, Restrained> = {
  huolang: { text: '想发火也忍住。', level: 9 },
  tiejiang: { text: '锤子举了又放下。', level: 8 },
  xuanshangpai: { text: '告示写歪了重贴不骂。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Restrained | null => {
  if (!isNpc(id) || !RESTRAINEDS[id]) return null
  return { ...RESTRAINEDS[id] }
}

/** 克制（副本），未知给 null */
export function restrainedOf(id: unknown): Restrained | null { return find(id) }
/** 文字，未知给空串 */
export function restrainedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function restrainedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isRestrained(id: unknown): boolean { return restrainedLevel(id) >= 7 }
/** 全部 NPC id */
export function restrainedIds(): string[] { return Object.keys(RESTRAINEDS) }
