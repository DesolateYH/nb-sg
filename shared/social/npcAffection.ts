/**
 * NPC 亲昵称呼 —— 关系近了怎么叫你，纯数据。
 *
 * ⚠ 称呼 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const AFFECTIONS: Record<string, Record<string, string>> = {
  huolang: { stranger: '客官', known: '老主顾', trusted: '自己人' },
  tiejiang: { stranger: '小兄弟', known: '小哥', trusted: '徒弟般的自己人' },
  xuanshangpai: { stranger: '少侠', known: '小友', trusted: '孩子' },
}

const ALL: readonly string[] = ['stranger', 'known', 'trusted']
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, tier: unknown): string => {
  if (!isNpc(id) || typeof tier !== 'string') return ''
  const table = AFFECTIONS[id]
  return table && Object.prototype.hasOwnProperty.call(table, tier) ? table[tier] : ''
}

/** 称呼，未知给空串 */
export function affectionOf(id: unknown, tier: unknown): string {
  return find(id, tier)
}

/** 是否亲昵档 */
export function isAffectionate(id: unknown, tier: unknown): boolean {
  return tier === 'trusted' && find(id, tier) !== ''
}

/** 称呼档：传 id 则列该 NPC 的，不传列全部 */
export function affectionTiers(id?: unknown): string[] {
  if (id !== undefined) {
    if (!isNpc(id) || !AFFECTIONS[id]) return []
    return ALL.filter((t) => Object.prototype.hasOwnProperty.call(AFFECTIONS[id], t))
  }
  return ALL.slice()
}

/** 一行可读，未知给空串 */
export function affectionLine(id: unknown, tier: unknown): string {
  const text = find(id, tier)
  return text ? `${id}叫你「${text}」` : ''
}
