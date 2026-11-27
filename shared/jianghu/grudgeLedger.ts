/**
 * 仇怨账 —— NPC 之间的旧怨与「又结了多少梁子」的升级，从档案派生 id 守门。
 *
 * 旧怨次数外部传入；纯数据、不进协议存档。缘由与升级门槛 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Grudge {
  a: string
  b: string
  reason: string
}

const IDS = NPC_PROFILES.map((p) => p.id)

/** 旧怨条目（无向） */
export const GRUDGES: readonly Grudge[] = [
  { a: 'huolang', b: 'xuanshangpai', reason: '货郎替旅人念错了告示上的价，两人多年不提。' },
  { a: 'tiejiang', b: 'xuanshangpai', reason: '铁匠接下的一单打造活被告示上的门槛卡了半月。' },
]

const key = (a: string, b: string): string => [a, b].sort().join('|')
const BY_KEY = new Map<string, Grudge>(GRUDGES.map((g) => [key(g.a, g.b), g]))
const KNOWN = new Set<string>(IDS)

const lookup = (a: unknown, b: unknown): Grudge | null => {
  if (typeof a !== 'string' || typeof b !== 'string' || a === b) return null
  if (!KNOWN.has(a) || !KNOWN.has(b)) return null
  const g = BY_KEY.get(key(a, b))
  return g ? { ...g } : null
}

/** 某对是否有仇怨，两序同值 */
export function grudgeOf(a: unknown, b: unknown): Grudge | null {
  return lookup(a, b)
}

/** 旧怨等级：每结三次梁子升一级，封顶三级 */
export function grudgeLevel(a: unknown, b: unknown, incidents: number): number {
  if (!lookup(a, b)) return 0
  if (!Number.isFinite(incidents) || incidents < 0 || !Number.isInteger(incidents)) return 0
  return Math.min(3, Math.floor(incidents / 3))
}

/** 是否已成仇（有旧怨即可） */
export function isFeud(a: unknown, b: unknown): boolean {
  return lookup(a, b) !== null
}

/** 旧怨缘由，未知给空串 */
export function grudgeText(a: unknown, b: unknown): string {
  const g = lookup(a, b)
  return g ? g.reason : ''
}

/** 所有仇怨对（副本） */
export function grudgePairs(): [string, string][] {
  return GRUDGES.map((g) => [g.a, g.b])
}
