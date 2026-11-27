/**
 * NPC 重逢 —— 离开一阵再回来时的话，纯数据。
 *
 * ⚠ 台词与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export type ReunionTier = 'short' | 'mid' | 'long'

export const REUNIONS: Record<string, Record<ReunionTier, string>> = {
  huolang: {
    short: '刚走就回来了？', mid: '好些天不见，新货到了。', long: '哟，还以为你不来了。',
  },
  tiejiang: {
    short: '又来了？', mid: '有阵子没见，炉子换了新的。', long: '这一走够久的。',
  },
  xuanshangpai: {
    short: '这就回来了？', mid: '告示换过两轮了。', long: '好久不见，外头的活还接不接？',
  },
}

const TIERS: readonly ReunionTier[] = ['short', 'mid', 'long']
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

const tierFor = (ticks: number): ReunionTier => {
  const t = clean(ticks)
  return t >= 5000 ? 'long' : t >= 500 ? 'mid' : 'short'
}

/** 重逢台词，未知给空串 */
export function reunionOf(id: unknown, tier: unknown): string {
  if (!isNpc(id) || typeof tier !== 'string' || !TIERS.includes(tier as ReunionTier)) return ''
  return REUNIONS[id][tier as ReunionTier]
}

/** 按离开时长分档 */
export function reunionTier(id: unknown, ticks: number): string {
  return isNpc(id) ? tierFor(ticks) : ''
}

/** 全部重逢档 */
export function reunionTiers(): ReunionTier[] {
  return TIERS.slice()
}

/** 是否某人的重逢台词 */
export function isReunion(id: unknown, text: unknown): boolean {
  if (typeof text !== 'string') return false
  return isNpc(id) && TIERS.some((t) => REUNIONS[id][t] === text)
}

/** 一行可读，未知给空串 */
export function reunionLine(id: unknown, ticks: number): string {
  if (!isNpc(id)) return ''
  return reunionOf(id, tierFor(ticks))
}
