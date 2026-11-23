import { describe, it, expect } from 'vitest'
import {
  REP_BASE, REP_PER_COMPLETED, REP_PER_DISPUTED, reputation,
  type TradeRecord,
} from '../shared/tradeReputation'

const R = (outcome: string, counterparty = 'bob'): TradeRecord =>
  ({ outcome, counterparty } as TradeRecord)

describe('tradeReputation — 由成交记录派生信誉', () => {
  it('starts at a neutral score with no records', () => {
    expect(REP_BASE).toBe(100)
    expect(REP_PER_COMPLETED).toBe(2)
    expect(REP_PER_DISPUTED).toBe(-10)
    expect(reputation([])).toEqual({
      score: 100, completed: 0, disputed: 0, cancelled: 0, disputePct: 0, badge: 'silver',
    })
  })

  it('awards 2 per completed, deducts 10 per disputed, ignores cancelled, floors at 0', () => {
    const good = reputation([R('completed'), R('completed'), R('cancelled')])
    expect(good.score).toBe(104)
    expect(good.completed).toBe(2)
    expect(good.cancelled).toBe(1)
    const bad = reputation(Array.from({ length: 20 }, () => R('disputed')))
    expect(bad.score).toBe(0)
    expect(bad.disputed).toBe(20)
  })

  it('assigns badges from score and dispute rate', () => {
    expect(reputation(Array.from({ length: 10 }, () => R('completed'))).badge).toBe('gold')
    expect(reputation([R('completed'), R('disputed')]).badge).toBe('risky')
    expect(reputation([R('completed'), R('completed'), R('completed'), R('completed'),
      R('completed'), R('completed'), R('completed'), R('disputed')]).badge).toBe('silver')
  })

  it('rounds dispute percent half-up with exact integer math', () => {
    // 7 成 1 纠纷 → 12.5% → 13（浮点路径会误舍成 12）
    const records = [
      ...Array.from({ length: 7 }, () => R('completed')),
      R('disputed'),
    ]
    expect(reputation(records).disputePct).toBe(13)
  })

  it('ignores malformed records and self-trades, and never mutates input', () => {
    const records = [
      R('completed', 'bob'),
      R('completed', 'alice'),
      R('completed', 'me'),
      R('bogus', 'bob'),
      null,
      { outcome: 'completed', counterparty: 5 },
    ] as TradeRecord[]
    const copy = [...records]
    const rep = reputation(records, 'me')
    expect(rep.completed).toBe(2)
    expect(rep.score).toBe(104)
    expect(records).toEqual(copy)
  })
})
