/**
 * 结义 —— 两名 NPC 之间结为兄弟的资格、名号与加成，从身份档案派生候选对。
 *
 * 等级 / 交谈次数外部传入；纯数据、不进协议存档。门槛与名号 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)

/** 所有无序 NPC 对（不含自结） */
export const SWORN_PAIRS: readonly (readonly [string, string])[] = (() => {
  const out: [string, string][] = []
  for (let i = 0; i < IDS.length; i++) {
    for (let j = i + 1; j < IDS.length; j++) out.push([IDS[i], IDS[j]])
  }
  return out
})()

const key = (a: string, b: string): string => [a, b].sort().join('|')
const KEYS = new Set<string>(SWORN_PAIRS.map(([a, b]) => key(a, b)))
const KNOWN = new Set<string>(IDS)

const isPair = (a: unknown, b: unknown): boolean =>
  typeof a === 'string' && typeof b === 'string' && a !== b
  && KNOWN.has(a) && KNOWN.has(b) && KEYS.has(key(a, b))

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

const MIN_LEVEL = 5
const MIN_TALKS = 5

/** 两人是否可结义：等级与交谈次数都达标 */
export function canSworn(a: unknown, b: unknown, la: number, lb: number, ta: number, tb: number): boolean {
  if (!isPair(a, b)) return false
  return clean(la) >= MIN_LEVEL && clean(lb) >= MIN_LEVEL
    && clean(ta) >= MIN_TALKS && clean(tb) >= MIN_TALKS
}

/** canSworn 的别名 */
export function swornReady(a: unknown, b: unknown, la: number, lb: number, ta: number, tb: number): boolean {
  return canSworn(a, b, la, lb, ta, tb)
}

/** 结义名号（两序同值），非候选对给空串 */
export function swornName(a: unknown, b: unknown): string {
  if (!isPair(a, b)) return ''
  // 名号按 id 字典序拼接，保证两序调用得到同一句
  const [first, second] = [a, b].sort()
  const nameA = NPC_PROFILES.find((p) => p.id === first)!.name
  const nameB = NPC_PROFILES.find((p) => p.id === second)!.name
  return `${nameA}与${nameB}·义兄弟`
}

/** 结义加成（整数，按两人年龄和现算），非候选对给 0 */
export function swornBonus(a: unknown, b: unknown): number {
  if (!isPair(a, b)) return 0
  const pa = NPC_PROFILES.find((p) => p.id === a)!
  const pb = NPC_PROFILES.find((p) => p.id === b)!
  return Number.isFinite(pa.age + pb.age) ? 1 + Math.floor((pa.age + pb.age) / 40) : 1
}

/** 一行可读，非候选对给空串 */
export function swornLine(a: unknown, b: unknown): string {
  if (!isPair(a, b)) return ''
  return `${swornName(a, b)}（义气加成 +${swornBonus(a, b)}）`
}
