/**
 * NPC 多疑 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Skeptical {
  text: string
  level: number
}

export const SKEPTICALS: Record<string, Skeptical> = {
  huolang: { text: '先问三遍来路。', level: 7 },
  tiejiang: { text: '每块料都敲了又敲。', level: 9 },
  xuanshangpai: { text: '告示要对照碑文。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Skeptical | null => {
  if (!isNpc(id) || !SKEPTICALS[id]) return null
  return { ...SKEPTICALS[id] }
}

/** 多疑（副本），未知给 null */
export function skepticalOf(id: unknown): Skeptical | null { return find(id) }
/** 文字，未知给空串 */
export function skepticalLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function skepticalLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSkeptical(id: unknown): boolean { return skepticalLevel(id) >= 7 }
/** 全部 NPC id */
export function skepticalIds(): string[] { return Object.keys(SKEPTICALS) }
