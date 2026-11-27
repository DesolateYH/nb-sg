/**
 * 悬赏榜排名 —— 按赏钱加经验给委托排座次，纯派生。
 *
 * ⚠ 评分口径 demo 自创。不进协议存档，两端现算同值。
 */
import { COMMISSIONS, commissionOf } from './bountyCommission'

export interface RankRow {
  id: string
  rank: number
  score: number
}

/** 评分 = 赏钱 + 经验 */
export function rankScore(id: unknown): number {
  const c = commissionOf(id)
  return c ? c.wuzhu + c.exp : 0
}

export const BOARD_RANK: readonly RankRow[] = COMMISSIONS
  .map((c) => ({ id: c.id, score: c.wuzhu + c.exp }))
  .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  .map((row, i) => ({ ...row, rank: i + 1 }))

const BY_ID = new Map<string, RankRow>(BOARD_RANK.map((r) => [r.id, r]))

/** 名次（从 1 起），未知给 0 */
export function rankOf(id: unknown): number {
  if (typeof id !== 'string') return 0
  const row = BY_ID.get(id)
  return row ? row.rank : 0
}

/** 前 n 名（副本），坏 n 退到 1 */
export function topBounties(n: number): RankRow[] {
  const limit = Number.isFinite(n) && n >= 1 && Number.isInteger(n) ? n : 1
  return BOARD_RANK.slice(0, limit).map((r) => ({ ...r }))
}

/** 一行可读，未知给空串 */
export function rankLine(id: unknown): string {
  const row = typeof id === 'string' ? BY_ID.get(id) : undefined
  return row ? `第 ${row.rank} 名：${row.id}（${row.score}）` : ''
}
