/**
 * NPC 朋友圈 —— 按信任阶段才认下的朋友，纯数据。
 *
 * ⚠ 好友关系与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

/** NPC → 好友 id 列表 */
export const FRIENDS: Record<string, string[]> = {
  huolang: ['tiejiang', 'xuanshangpai'],
  tiejiang: ['huolang', 'xuanshangpai'],
  xuanshangpai: ['huolang', 'tiejiang'],
}

const key = (a: string, b: string): string => [a, b].sort().join('|')
const TRUST_REQ: Record<string, number> = {
  [key('huolang', 'tiejiang')]: 10,
  [key('huolang', 'xuanshangpai')]: 30,
  [key('tiejiang', 'xuanshangpai')]: 20,
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 当前信任下的好友 id（副本），未知给空 */
export function friendsOf(id: unknown, trust: number): string[] {
  if (!isNpc(id) || !FRIENDS[id]) return []
  const t = clean(trust)
  if (t < 0) return []
  return FRIENDS[id].filter((f) => f !== id && KNOWN.has(f) && (TRUST_REQ[key(id, f)] ?? 0) <= t).slice()
}

/** 好友数 */
export function friendCount(id: unknown, trust: number): number {
  return friendsOf(id, trust).length
}

/** 是否好友 */
export function isFriend(id: unknown, friend: unknown, trust: number): boolean {
  if (typeof friend !== 'string') return false
  return friendsOf(id, trust).includes(friend)
}

/** 全部好友 id（不看信任，副本） */
export function friendIds(id: unknown): string[] {
  if (!isNpc(id) || !FRIENDS[id]) return []
  return FRIENDS[id].filter((f) => f !== id && KNOWN.has(f)).slice()
}

/** 一行可读，未知给空串 */
export function friendLine(id: unknown, trust: number): string {
  const friends = friendsOf(id, trust)
  return friends.length ? `${id}的朋友：${friends.join('、')}` : ''
}
