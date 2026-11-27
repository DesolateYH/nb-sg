/**
 * NPC 话题权重 —— 哪些话题更爱聊，纯数据。
 *
 * ⚠ 权重 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const WEIGHTS: Record<string, Record<string, number>> = {
  huolang: { goods: 9, road: 5, weather: 2 },
  tiejiang: { forge: 8, ore: 6, gossip: 1 },
  xuanshangpai: { board: 9, stele: 7, weather: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, topic: unknown): number => {
  if (!isNpc(id) || typeof topic !== 'string') return 0
  const table = WEIGHTS[id]
  return table && Object.prototype.hasOwnProperty.call(table, topic) ? table[topic] : 0
}

/** 话题权重，未知给 0 */
export function weightOf(id: unknown, topic: unknown): number {
  return find(id, topic)
}

/** 权重最高的话题 id，未知给空串 */
export function topTopic(id: unknown): string {
  if (!isNpc(id) || !WEIGHTS[id]) return ''
  return Object.keys(WEIGHTS[id]).sort((a, b) => WEIGHTS[id][b] - WEIGHTS[id][a] || a.localeCompare(b))[0]
}

/** 是否高优先级（权重>=7） */
export function isHighPriority(id: unknown, topic: unknown): boolean {
  return find(id, topic) >= 7
}

/** 一行可读，未知给空串 */
export function weightLine(id: unknown): string {
  const topic = topTopic(id)
  if (!topic) return ''
  return `${id}最爱聊：${topic}（${weightOf(id, topic)}）`
}

/** 全部 NPC id */
export function weightIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
