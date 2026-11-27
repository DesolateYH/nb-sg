/**
 * 话题解锁 —— 信任够了才问得出的话题，纯数据。
 *
 * ⚠ 话题与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Unlock {
  id: string
  minTrust: number
  label: string
}

export const UNLOCKS: Record<string, Record<string, Unlock>> = {
  huolang: {
    goods: { id: 'goods', minTrust: 3, label: '问货' },
    road: { id: 'road', minTrust: 12, label: '问谷外的路' },
  },
  tiejiang: {
    forge: { id: 'forge', minTrust: 2, label: '问打造' },
    oldroad: { id: 'oldroad', minTrust: 20, label: '问旧道' },
  },
  xuanshangpai: {
    board: { id: 'board', minTrust: 3, label: '问告示' },
    stele: { id: 'stele', minTrust: 15, label: '问碑文' },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, topic: unknown): Unlock | null => {
  if (!isNpc(id) || typeof topic !== 'string') return null
  const table = UNLOCKS[id]
  return table && Object.prototype.hasOwnProperty.call(table, topic)
    ? { ...table[topic] } : null
}

/** 话题解锁条件（副本），未知给 null */
export function unlockOf(id: unknown, topic: unknown): Unlock | null {
  return find(id, topic)
}

/** 是否信任够解锁 */
export function isUnlocked(id: unknown, topic: unknown, trust: number): boolean {
  const u = find(id, topic)
  return !!u && Number.isFinite(trust) && trust >= u.minTrust && Number.isInteger(trust)
}

/** 该 NPC 的话题 id */
export function unlockTopics(id: unknown): string[] {
  if (!isNpc(id) || !UNLOCKS[id]) return []
  return Object.keys(UNLOCKS[id])
}

/** 话题数 */
export function unlockCount(id: unknown): number {
  return unlockTopics(id).length
}

/** 一行可读，未知给空串 */
export function unlockLine(id: unknown, topic: unknown): string {
  const u = find(id, topic)
  return u ? `${topic}·${u.label}（信任 ${u.minTrust}）` : ''
}
