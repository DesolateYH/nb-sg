/**
 * 玩家交易信誉：由已结束的交易记录派生分数、纠纷率与徽章（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 基础分、权重与徽章阈值全是 demo 自创，官方考据文档没有信誉系统数据。
 */
export const REP_BASE = 100
export const REP_PER_COMPLETED = 2
export const REP_PER_DISPUTED = -10
const MAX_COUNT = 1e12 // 防止超大记录数把分数算出安全整数范围

export type TradeOutcome = 'completed' | 'disputed' | 'cancelled'
export type ReputationBadge = 'gold' | 'silver' | 'bronze' | 'risky'

export interface TradeRecord {
  outcome: TradeOutcome
  counterparty: string
}

export interface Reputation {
  score: number
  completed: number
  disputed: number
  cancelled: number
  /** 纠纷率百分比，四舍五入（整数算式，避免浮点误舍） */
  disputePct: number
  badge: ReputationBadge
}

function badgeOf(score: number, disputePct: number): ReputationBadge {
  if (score >= 120 && disputePct <= 5) return 'gold'
  if (score >= 100 && disputePct <= 15) return 'silver'
  if (score >= 80 && disputePct <= 25) return 'bronze'
  return 'risky'
}

/**
 * 派生信誉。非法记录与和自己交易（传入 selfId 时）被忽略；分数下限 0。
 * 纠纷率用 BigInt 做精确四舍五入，不传输入。
 */
export function reputation(records: readonly TradeRecord[], selfId?: string): Reputation {
  let completed = 0
  let disputed = 0
  let cancelled = 0
  if (Array.isArray(records)) {
    for (const r of records) {
      if (!r || typeof r !== 'object') continue
      if (r.outcome !== 'completed' && r.outcome !== 'disputed' && r.outcome !== 'cancelled') continue
      if (typeof r.counterparty !== 'string') continue
      if (selfId !== undefined && r.counterparty === selfId) continue
      if (r.outcome === 'completed' && completed < MAX_COUNT) completed += 1
      else if (r.outcome === 'disputed' && disputed < MAX_COUNT) disputed += 1
      else if (r.outcome === 'cancelled' && cancelled < MAX_COUNT) cancelled += 1
    }
  }

  const score = Math.max(
    0,
    REP_BASE + REP_PER_COMPLETED * completed + REP_PER_DISPUTED * disputed,
  )
  const total = completed + disputed
  const disputePct =
    total > 0
      ? Number((BigInt(disputed) * 100n + BigInt(total) / 2n) / BigInt(total))
      : 0
  return { score, completed, disputed, cancelled, disputePct, badge: badgeOf(score, disputePct) }
}
