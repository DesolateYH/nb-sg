/**
 * 江湖姻缘 —— NPC 之间的相配关系与默契分，纯数据。
 *
 * ⚠ 姻缘关系与分数 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

const PAIRS: readonly (readonly [string, string])[] = [
  ['huolang', 'xuanshangpai'],
  ['tiejiang', 'xuanshangpai'],
]

export const COUPLES: readonly (readonly [string, string])[] = PAIRS.filter(
  (p) => KNOWN.has(p[0]) && KNOWN.has(p[1]) && p[0] !== p[1],
)

const key = (a: string, b: string): string => [a, b].sort().join('|')
const SCORES: Record<string, number> = {
  [key('huolang', 'xuanshangpai')]: 6,
  [key('tiejiang', 'xuanshangpai')]: 4,
}
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 姻缘对（两序同值），未知给 null */
export function coupleOf(a: unknown, b: unknown): [string, string] | null {
  if (!isNpc(a) || !isNpc(b) || a === b) return null
  const pair = [a as string, b as string].sort()
  return COUPLES.some((p) => key(p[0], p[1]) === pair.join('|')) ? [pair[0], pair[1]] : null
}

/** 默契分，无姻缘给 0 */
export function matchScore(a: unknown, b: unknown): number {
  if (!isNpc(a) || !isNpc(b) || a === b) return 0
  const k = key(a, b)
  return Object.prototype.hasOwnProperty.call(SCORES, k) ? SCORES[k] : 0
}

/** 是否相配 */
export function isCouple(a: unknown, b: unknown): boolean {
  return coupleOf(a, b) !== null
}

/** 全部姻缘对（副本） */
export function couplePairs(): [string, string][] {
  return COUPLES.map((p) => [p[0], p[1]])
}

/** 一行可读，未知给空串 */
export function coupleLine(a: unknown, b: unknown): string {
  if (!isCouple(a, b)) return ''
  return `${a}与${b}：默契 ${matchScore(a, b)}`
}
