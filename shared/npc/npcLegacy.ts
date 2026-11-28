/**
 * NPC 传承 —— 每人留给后世的这点东西，纯数据。
 *
 * ⚠ 传承文案与分量 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Legacy {
  id: string
  text: string
  score: number
}

export const LEGACIES: Record<string, Legacy> = {
  huolang: { id: 'scale', text: '那条货路，后来的人还在走。', score: 6 },
  tiejiang: { id: 'forge', text: '炉边的手艺传了三个徒弟。', score: 8 },
  xuanshangpai: { id: 'stele', text: '抄下的碑纸，堆了半屋子。', score: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Legacy | null => {
  if (!isNpc(id) || !LEGACIES[id]) return null
  return { ...LEGACIES[id] }
}

/** 传承（副本），未知给 null */
export function legacyOf(id: unknown): Legacy | null {
  return find(id)
}

/** 传承分量，未知给 0 */
export function legacyScore(id: unknown): number {
  const l = find(id)
  return l ? l.score : 0
}

/** 是否有传承 */
export function hasLegacy(id: unknown): boolean {
  return find(id) !== null
}

/** 全部传承 id */
export function legacyIds(): string[] {
  return Object.values(LEGACIES).map((l) => l.id)
}

/** 一行可读，未知给空串 */
export function legacyLine(id: unknown): string {
  const l = find(id)
  return l ? `${l.text}（分量 ${l.score}）` : ''
}
