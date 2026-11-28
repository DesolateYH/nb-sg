/**
 * NPC 收藏 —— 每人珍视的几样小物与由来，纯数据。
 *
 * ⚠ 藏品与说明 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Collection {
  itemId: string
  note: string
}

export const COLLECTIONS: Record<string, Collection[]> = {
  huolang: [
    { itemId: 'tiejian', note: '第一单生意赚来的铁剑，没卖出去。' },
    { itemId: 'zhusun', note: '有人送的笋干，一直没舍得吃。' },
  ],
  tiejiang: [
    { itemId: 'chitiekuang', note: '旧道里带回来的矿样。' },
    { itemId: 'tieding', note: '自己打歪的铁钉，留着记错。' },
  ],
  xuanshangpai: [
    { itemId: 'canyu', note: '碑林捡的残玉，字还没认全。' },
    { itemId: 'lugen', note: '听溪亭边采的芦根。' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (c: Collection): Collection => ({ ...c })

/** 藏品列表（副本），未知给空 */
export function collectionOf(id: unknown): Collection[] {
  if (!isNpc(id) || !COLLECTIONS[id]) return []
  return COLLECTIONS[id].map(copy)
}

/** 藏品数 */
export function collectionCount(id: unknown): number {
  return collectionOf(id).length
}

/** 藏品 itemId 列表 */
export function collectionItems(id: unknown): string[] {
  return collectionOf(id).map((c) => c.itemId)
}

/** 是否收藏某物 */
export function isCollected(id: unknown, itemId: unknown): boolean {
  if (typeof itemId !== 'string') return false
  return collectionItems(id).includes(itemId)
}

/** 一行可读，未知给空串 */
export function collectionLine(id: unknown): string {
  return collectionOf(id).map((c) => c.note).join(' ')
}
