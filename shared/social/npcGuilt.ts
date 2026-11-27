/**
 * NPC 愧疚 —— 心里有亏欠时的样子，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Guilt {
  text: string
  level: number
}

export const GUILTS: Record<string, Guilt> = {
  huolang: { text: '算错那笔账，他记到现在。', level: 4 },
  tiejiang: { text: '旧道那趟，他总觉得欠着。', level: 8 },
  xuanshangpai: { text: '没替人念清告示，心里过意不去。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Guilt | null => {
  if (!isNpc(id) || !GUILTS[id]) return null
  return { ...GUILTS[id] }
}

/** 愧疚（副本），未知给 null */
export function guiltOf(id: unknown): Guilt | null { return find(id) }
/** 文字，未知给空串 */
export function guiltLine(id: unknown): string { const g = find(id); return g ? g.text : '' }
/** 愧疚程度，未知给 0 */
export function guiltLevel(id: unknown): number { const g = find(id); return g ? g.level : 0 }
/** 是否心里有愧（>=6） */
export function isGuilty(id: unknown): boolean { return guiltLevel(id) >= 6 }
/** 全部 NPC id */
export function guiltIds(): string[] { return NPC_PROFILES.map((p) => p.id) }
