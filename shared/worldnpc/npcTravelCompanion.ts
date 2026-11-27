/**
 * NPC 旅伴 —— 出门时跟谁搭伴，纯数据。
 *
 * ⚠ 关系与默契 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))
const key = (a: string, b: string): string => [a, b].sort().join('|')

export const COMPANIONS: Record<string, string[]> = {
  huolang: ['tiejiang'],
  tiejiang: ['huolang'],
  xuanshangpai: [],
}

const BONDS: Record<string, number> = {
  [key('huolang', 'tiejiang')]: 6,
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && IDS.has(v)
const rows = (id: unknown): string[] => isNpc(id) && COMPANIONS[id] ? COMPANIONS[id].filter(isNpc) : []

/** 旅伴（副本），未知给空 */
export function companionOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 默契值，未知给 0 */
export function companionBond(id: unknown, other: unknown): number {
  if (!isNpc(id) || !isNpc(other) || id === other || !rows(id).includes(other as string)) return 0
  const k = key(id as string, other as string)
  return Object.prototype.hasOwnProperty.call(BONDS, k) ? BONDS[k] : 0
}

/** 是否亲密旅伴（>=5） */
export function isCloseCompanion(id: unknown, other: unknown): boolean {
  return companionBond(id, other) >= 5
}

/** 一行可读，未知给空串 */
export function companionLine(id: unknown): string {
  const list = rows(id)
  return list.length ? `${id}的旅伴：${list.join('、')}` : ''
}

/** 全部 NPC id */
export function companionIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
