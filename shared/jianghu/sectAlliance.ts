/**
 * 门派同盟 —— 哪两派互相照应，纯数据。
 *
 * ⚠ 同盟关系 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))

const SEED: readonly (readonly [string, string])[] = [
  ['行商', '铸剑一脉'],
]

export const ALLIANCES: readonly (readonly [string, string])[] = SEED.filter(
  (p) => SECT_IDS.has(p[0]) && SECT_IDS.has(p[1]) && p[0] !== p[1],
)

const key = (a: string, b: string): string => [a, b].sort().join('|')
const KEYS = new Set<string>(ALLIANCES.map((p) => key(p[0], p[1])))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)

/** 同盟（两序同值），无则 null */
export function allianceOf(a: unknown, b: unknown): { a: string; b: string } | null {
  if (!isSect(a) || !isSect(b) || a === b) return null
  const pair = [a as string, b as string].sort()
  return KEYS.has(pair.join('|')) ? { a: pair[0], b: pair[1] } : null
}

/** 是否结盟 */
export function isAllied(a: unknown, b: unknown): boolean {
  return allianceOf(a, b) !== null
}

/** 全部同盟对（副本） */
export function alliancePairs(): [string, string][] {
  return ALLIANCES.map((p) => [p[0], p[1]])
}

/** 一行可读，未知给空串 */
export function allianceLine(a: unknown, b: unknown): string {
  const pair = allianceOf(a, b)
  return pair ? `${pair.a} ↔ ${pair.b} 同盟` : ''
}
