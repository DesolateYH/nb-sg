/**
 * NPC 门派排名 —— 按影响度给门派排座次，纯数据。
 *
 * ⚠ 并列按 id 序，评分口径复用 npcSect。
 */
import { SECTS, sectInfluence } from '../npc/npcSect'

export interface RankRow {
  id: string
  score: number
  rank: number
}

/** 评分 = 门派影响度 */
export function rankScore(id: unknown): number {
  if (typeof id !== 'string') return 0
  return sectInfluence(id)
}

export const RANK: readonly RankRow[] = SECTS
  .map((s) => ({ id: s.id, score: sectInfluence(s.id) }))
  .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  .map((row, i) => ({ ...row, rank: i + 1 }))

const BY_ID = new Map<string, RankRow>(RANK.map((r) => [r.id, r]))

/** 名次（从 1 起），未知给 0 */
export function rankOf(id: unknown): number {
  if (typeof id !== 'string') return 0
  const row = BY_ID.get(id)
  return row ? row.rank : 0
}

/** 全部门派 id（按名次） */
export function rankIds(): string[] {
  return RANK.map((r) => r.id)
}

/** 是否头名 */
export function isTop(id: unknown): boolean {
  return rankOf(id) === 1
}

/** 一行可读，未知给空串 */
export function rankLine(id: unknown): string {
  const row = typeof id === 'string' ? BY_ID.get(id) : undefined
  return row ? `第 ${row.rank} 名：${row.id}（${row.score}）` : ''
}
