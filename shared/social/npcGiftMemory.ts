/**
 * NPC 赠礼记忆 —— 每人记得你送过哪些东西，纯数据。
 *
 * ⚠ 物品 id demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const GIFT_MEM: Record<string, string[]> = {
  huolang: ['zhusun', 'lugen'],
  tiejiang: ['chitiekuang', 'tieding'],
  xuanshangpai: ['canyu', 'lugen'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const rows = (id: unknown): string[] => isNpc(id) && GIFT_MEM[id] ? GIFT_MEM[id] : []

/** 赠礼记忆（副本），未知给空 */
export function memOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 是否记得送过某物 */
export function rememberGift(id: unknown, item: unknown): boolean {
  if (typeof item !== 'string') return false
  return rows(id).includes(item)
}

/** 是否记得（同 rememberGift） */
export function isRemembered(id: unknown, item: unknown): boolean {
  return rememberGift(id, item)
}

/** 全部 NPC id */
export function memIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function memLine(id: unknown): string {
  const items = rows(id)
  return items.length ? `记得你送过：${items.join('、')}` : ''
}
