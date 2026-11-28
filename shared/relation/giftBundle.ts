/**
 * 礼物组合 —— 每人几套「送这一包最讨喜」的物品搭配，评分复用赠礼偏好。
 *
 * 纯数据、不进协议存档。组合与 id demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'
import { preferenceScore } from './giftPreference'

export interface GiftBundle {
  id: string
  items: string[]
}

export const BUNDLES: Record<string, GiftBundle[]> = {
  huolang: [
    { id: '山货包', items: ['zhusun', 'lugen'] },
    { id: '行商礼', items: ['zhusun', 'canyu'] },
  ],
  tiejiang: [
    { id: '打铁料', items: ['chitiekuang', 'tieding'] },
    { id: '炉边礼', items: ['chitiekuang', 'xiaoducang'] },
  ],
  xuanshangpai: [
    { id: '碑林礼', items: ['canyu', 'zhusun'] },
    { id: '告示礼', items: ['canyu', 'lugen'] },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, bundleId: unknown): GiftBundle | null => {
  if (!isNpc(id) || typeof bundleId !== 'string') return null
  const list = BUNDLES[id]
  const b = list && list.find((row) => row.id === bundleId)
  return b ? { ...b, items: b.items.slice() } : null
}

/** 组合定义（副本），未知给 null */
export function bundleOf(id: unknown, bundleId: unknown): GiftBundle | null {
  return find(id, bundleId)
}

/** 组合对 NPC 的讨喜分（各物品偏好分之和） */
export function bundleScore(id: unknown, bundleId: unknown): number {
  const b = find(id, bundleId)
  if (!b) return 0
  return b.items.reduce((sum, item) => sum + preferenceScore(id, item), 0)
}

/** 是否为某组合 id */
export function isBundle(id: unknown, bundleId: unknown): boolean {
  return find(id, bundleId) !== null
}

/** 该 NPC 的组合 id 列表 */
export function bundleIds(id: unknown): string[] {
  if (!isNpc(id)) return []
  return (BUNDLES[id] ?? []).map((b) => b.id)
}

/** 一行可读，未知给空串 */
export function bundleLine(id: unknown, bundleId: unknown): string {
  const b = find(id, bundleId)
  return b ? `${b.id}（讨喜 ${bundleScore(id, bundleId)}）` : ''
}
