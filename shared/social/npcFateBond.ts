/**
 * NPC 缘分 —— 初见时那种说不清的投缘，纯数据。
 *
 * ⚠ 缘分文案与分值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FateBond {
  text: string
  score: number
}

export const BOND: Record<string, FateBond> = {
  huolang: { text: '一见如故，话特别投机。', score: 8 },
  tiejiang: { text: '话不多，却莫名信得过。', score: 5 },
  xuanshangpai: { text: '他看你一眼，像看见了故人。', score: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FateBond | null => {
  if (!isNpc(id) || !BOND[id]) return null
  return { ...BOND[id] }
}

/** 缘分（副本），未知给 null */
export function fateOf(id: unknown): FateBond | null {
  return find(id)
}

/** 缘分分值，未知给 0 */
export function fateScore(id: unknown): number {
  const f = find(id)
  return f ? f.score : 0
}

/** 是否格外投缘（>=7） */
export function isFated(id: unknown): boolean {
  return fateScore(id) >= 7
}

/** 全部 NPC id */
export function fateIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function fateLine(id: unknown): string {
  const f = find(id)
  return f ? `${f.text}（${f.score}）` : ''
}
