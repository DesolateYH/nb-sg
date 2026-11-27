/**
 * 门派竞争 —— 两派之间的旧怨烈度随时间起伏，纯数据。
 *
 * ⚠ 竞争对与起伏周期 demo 自创。不进协议存档。
 */
import { SECTS } from './npcSect'

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))

const PAIRS: readonly (readonly [string, string])[] = [
  ['行商', '守陵人之后'],
  ['铸剑一脉', '守陵人之后'],
]

export const RIVALRIES: readonly (readonly [string, string])[] = PAIRS.filter(
  (p) => SECT_IDS.has(p[0]) && SECT_IDS.has(p[1]) && p[0] !== p[1],
)

const key = (a: string, b: string): string => [a, b].sort().join('|')

// 键必须与 key(a,b) 同为排序序（守 < 行 < 铸），否则查表恒不命中
const BASE: Record<string, number> = {
  [key('行商', '守陵人之后')]: 5,
  [key('铸剑一脉', '守陵人之后')]: 3,
}
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 竞争关系（两序同值），未知给 null */
export function rivalryOf(a: unknown, b: unknown): { a: string; b: string; base: number } | null {
  if (!isSect(a) || !isSect(b) || a === b) return null
  const pair = [a as string, b as string].sort()
  const k = pair.join('|')
  if (!Object.prototype.hasOwnProperty.call(BASE, k)) return null
  return { a: pair[0], b: pair[1], base: BASE[k] }
}

/** 某派当前的最大竞争烈度，未知给 0 */
export function rivalryLevel(sect: unknown, tick: number): number {
  if (!isSect(sect)) return 0
  let best = 0
  for (const [a, b] of RIVALRIES) {
    if (a !== sect && b !== sect) continue
    const wave = safe(tick) % 1000 < 500 ? 1 : 0
    best = Math.max(best, (BASE[key(a, b)] ?? 0) + wave)
  }
  return best
}

/** 全部竞争对（副本） */
export function rivalryPairs(): [string, string][] {
  return RIVALRIES.map((p) => [p[0], p[1]])
}

/** 一行可读，未知给空串 */
export function rivalryLine(sect: unknown, tick: number): string {
  const level = rivalryLevel(sect, tick)
  if (!level) return ''
  const foes = RIVALRIES.filter((p) => p[0] === sect || p[1] === sect)
    .map((p) => (p[0] === sect ? p[1] : p[0]))
  return `${sect}与${foes.join('、')}竞争（烈度 ${level}）`
}
