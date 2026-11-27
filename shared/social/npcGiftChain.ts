/**
 * NPC 赠礼链 —— 一件件送下去才有下文，纯数据。
 *
 * ⚠ 礼物与顺序 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const CHAINS: Record<string, string[]> = {
  huolang: ['zhusun', 'lugen', 'canyu'],
  tiejiang: ['chitiekuang', 'tieding'],
  xuanshangpai: ['canyu', 'lugen'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const rows = (id: unknown): string[] => isNpc(id) && CHAINS[id] ? CHAINS[id] : []

/** 赠礼链（副本），未知给空 */
export function chainOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 下一件没送过的礼物，全送完给空串 */
export function nextGift(id: unknown, given: readonly unknown[]): string {
  const have = new Set(Array.isArray(given) ? given.filter((g): g is string => typeof g === 'string') : [])
  return rows(id).find((g) => !have.has(g)) ?? ''
}

/** 是否送完整条链 */
export function isComplete(id: unknown, given: readonly unknown[]): boolean {
  const list = rows(id)
  if (!list.length) return false
  const have = new Set(Array.isArray(given) ? given.filter((g): g is string => typeof g === 'string') : [])
  return list.every((g) => have.has(g))
}

/** 全部 NPC id */
export function chainIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function chainLine(id: unknown): string {
  const list = rows(id)
  return list.length ? list.join(' → ') : ''
}
