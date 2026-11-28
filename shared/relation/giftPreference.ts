/**
 * 赠礼偏好 —— 每名 NPC 对各物品的喜好分，决定收不收与怎么答。
 *
 * 纯数据、不进协议存档。物品 id 用 hasOwnProperty 守门；分数与台词 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const PREFERENCES: Record<string, Record<string, number>> = {
  huolang: { zhusun: 5, lugen: 4, canyu: 2 },
  tiejiang: { chitiekuang: 6, tieding: 3, xiaoducang: 1 },
  xuanshangpai: { canyu: 5, zhusun: 2, lugen: 2 },
}

const TIERS = new Set<string>(['stranger', 'known', 'trusted'])
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const tableOf = (id: unknown): Record<string, number> =>
  isNpc(id) && PREFERENCES[id] ? PREFERENCES[id] : {}

/** 物品偏好分，未知给 0 */
export function preferenceScore(id: unknown, item: unknown): number {
  if (typeof item !== 'string') return 0
  const table = tableOf(id)
  return Object.prototype.hasOwnProperty.call(table, item) ? table[item] : 0
}

/** 喜欢的物品 id（分数降序，副本） */
export function likedItems(id: unknown): string[] {
  const table = tableOf(id)
  return Object.keys(table)
    .filter((k) => Object.prototype.hasOwnProperty.call(table, k) && table[k] > 0)
    .sort((a, b) => table[b] - table[a] || a.localeCompare(b))
}

/** 是否喜欢该物品 */
export function isLiked(id: unknown, item: unknown): boolean {
  return preferenceScore(id, item) > 0
}

/** 送礼结果。送对或已到信赖则收下；坏 tier 一律不收 */
export function giftReply(id: unknown, item: unknown, tier: unknown): { accepted: boolean; text: string } {
  if (!isNpc(id) || typeof tier !== 'string' || !TIERS.has(tier)) return { accepted: false, text: '' }
  if (isLiked(id, item)) return { accepted: true, text: '正合我意，收下了。' }
  if (tier === 'trusted') return { accepted: true, text: '自己人送的，我都收下。' }
  return { accepted: false, text: '这东西我用不上，拿回去吧。' }
}

/** 一行可读，未知给空串 */
export function preferenceLine(id: unknown): string {
  const liked = likedItems(id)
  return liked.length ? `偏爱：${liked.join('、')}` : ''
}
