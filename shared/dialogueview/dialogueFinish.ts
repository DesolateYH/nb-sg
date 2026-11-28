/**
 * 对话收尾 —— 结束对话时的最后一句，按关系冷热分档，纯数据。
 *
 * ⚠ 台词与分数 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Finish {
  text: string
  score: number
}

export const FINISHES: Record<string, Record<string, Finish>> = {
  huolang: {
    cold: { text: '慢走。', score: 0 },
    trusted: { text: '下回来，好货先给你留着。', score: 3 },
  },
  tiejiang: {
    cold: { text: '嗯。', score: -1 },
    trusted: { text: '慢走，你的活我记着。', score: 4 },
  },
  xuanshangpai: {
    cold: { text: '小心路上。', score: 1 },
    trusted: { text: '回来再找我说话。', score: 3 },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, tier: unknown): Finish | null => {
  if (!isNpc(id) || typeof tier !== 'string') return null
  const table = FINISHES[id]
  if (!table || !Object.prototype.hasOwnProperty.call(table, tier)) return null
  return { ...table[tier] }
}

/** 收尾（副本），未知给 null */
export function finishOf(id: unknown, tier: unknown): Finish | null {
  return find(id, tier)
}

/** 收尾文字，未知给空串 */
export function finishLine(id: unknown, tier: unknown): string {
  const f = find(id, tier)
  return f ? f.text : ''
}

/** 收尾分数，未知给 0 */
export function finishScore(id: unknown, tier: unknown): number {
  const f = find(id, tier)
  return f ? f.score : 0
}

/** 是否热情收尾 */
export function isWarmFinish(id: unknown, tier: unknown): boolean {
  return finishScore(id, tier) > 0
}

/** 该 NPC 的收尾档 */
export function finishTiers(id: unknown): string[] {
  if (!isNpc(id) || !FINISHES[id]) return []
  return Object.keys(FINISHES[id])
}
