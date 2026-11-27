/**
 * NPC 生肖相合 —— 两人属相投不投缘，纯数据。
 *
 * ⚠ 相合分数 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))
const key = (a: string, b: string): string => [a, b].sort().join('|')

export const COMPAT: Record<string, number> = {
  [key('huolang', 'tiejiang')]: 7,
  [key('huolang', 'xuanshangpai')]: 5,
  [key('tiejiang', 'xuanshangpai')]: 8,
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && IDS.has(v)

/** 相合分数，无 / 未知给 0，两序同值 */
export function compatOf(a: unknown, b: unknown): number {
  if (!isNpc(a) || !isNpc(b) || a === b) return 0
  const k = key(a, b)
  return Object.prototype.hasOwnProperty.call(COMPAT, k) ? COMPAT[k] : 0
}

/** 相合分数（同 compatOf） */
export function compatScore(a: unknown, b: unknown): number {
  return compatOf(a, b)
}

/** 是否相合（有分数） */
export function isCompatible(a: unknown, b: unknown): boolean {
  return compatOf(a, b) > 0
}

/** 全部相合对（副本） */
export function compatPairs(): [string, string][] {
  return Object.keys(COMPAT).map((k) => {
    const parts = k.split('|')
    return [parts[0], parts[1]]
  })
}

/** 一行可读，无则空串 */
export function compatLine(a: unknown, b: unknown): string {
  const score = compatOf(a, b)
  return score ? `相合 ${score}` : ''
}
