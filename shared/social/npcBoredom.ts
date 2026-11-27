/**
 * NPC 无聊 —— 没客人时怎么打发时间，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Boredom {
  text: string
  level: number
}

export const BOREDOMS: Record<string, Boredom> = {
  huolang: { text: '把货又数了一遍。', level: 4 },
  tiejiang: { text: '反复磨同一块料。', level: 7 },
  xuanshangpai: { text: '把告示从头念到尾。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Boredom | null => {
  if (!isNpc(id) || !BOREDOMS[id]) return null
  return { ...BOREDOMS[id] }
}

/** 无聊表现（副本），未知给 null */
export function boredomOf(id: unknown): Boredom | null {
  return find(id)
}

/** 文字，未知给空串 */
export function boredomLine(id: unknown): string {
  const b = find(id)
  return b ? b.text : ''
}

/** 无聊程度，未知给 0 */
export function boredomLevel(id: unknown): number {
  const b = find(id)
  return b ? b.level : 0
}

/** 是否坐不住（>=6） */
export function isRestless(id: unknown): boolean {
  return boredomLevel(id) >= 6
}

/** 全部 NPC id */
export function boredomIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
