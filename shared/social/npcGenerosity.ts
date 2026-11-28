/**
 * NPC 慷慨 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Generosity {
  text: string
  level: number
}

export const GENEROSITIES: Record<string, Generosity> = {
  huolang: { text: '好货先让给你挑。', level: 9 },
  tiejiang: { text: '料不够也借你。', level: 6 },
  xuanshangpai: { text: '把仅有的披风给你。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Generosity | null => {
  if (!isNpc(id) || !GENEROSITIES[id]) return null
  return { ...GENEROSITIES[id] }
}

/** 慷慨（副本），未知给 null */
export function generosityOf(id: unknown): Generosity | null { return find(id) }
/** 文字，未知给空串 */
export function generosityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function generosityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isGenerous(id: unknown): boolean { return generosityLevel(id) >= 7 }
/** 全部 NPC id */
export function generosityIds(): string[] { return Object.keys(GENEROSITIES) }
