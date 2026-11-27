/**
 * NPC 羁绊 —— 两名 NPC 之间的情谊与玩家推动的羁绊值，纯数据。
 *
 * 交谈与赠礼数外部传入；不进协议存档。换算与分档 demo 自创。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)

export const BONDS: readonly (readonly [string, string])[] = (() => {
  const out: [string, string][] = []
  for (let i = 0; i < IDS.length; i++) {
    for (let j = i + 1; j < IDS.length; j++) out.push([IDS[i], IDS[j]])
  }
  return out
})()

const KNOWN = new Set<string>(IDS)
const KEYS = new Set<string>(BONDS.map(([a, b]) => [a, b].sort().join('|')))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 羁绊对（副本），两序同值，未知给 null */
export function bondOf(a: unknown, b: unknown): [string, string] | null {
  if (!isNpc(a) || !isNpc(b) || a === b) return null
  const pair = [a as string, b as string].sort()
  return KEYS.has(pair.join('|')) ? [pair[0], pair[1]] : null
}

/** 羁绊值：交谈 1、赠礼 5；坏值归零 */
export function bondScore(id: unknown, talks: number, gifts: number): number {
  if (!isNpc(id)) return 0
  return clean(talks) + clean(gifts) * 5
}

/** 羁绊档，未知 id 给空串 */
export function bondTier(id: unknown, value: number): string {
  if (!isNpc(id)) return ''
  const v = clean(value)
  return v >= 30 ? 'close' : v >= 8 ? 'familiar' : 'stranger'
}

/** 全部羁绊对（副本） */
export function bondPairs(): [string, string][] {
  return BONDS.map((p) => [p[0], p[1]])
}

/** 一行可读，未知给空串 */
export function bondLine(id: unknown, value: number): string {
  const tier = bondTier(id, value)
  return tier ? `${id}：${tier}（羁绊 ${clean(value)}）` : ''
}
