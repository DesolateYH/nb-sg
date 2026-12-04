import { describe, expect, it } from 'vitest'
import { reputation, type TradeRecord } from '../shared/tradeReputation'

const R = (outcome: string, counterparty = 'bob'): TradeRecord =>
  ({ outcome, counterparty } as TradeRecord)
const times = (n: number, make: () => TradeRecord): TradeRecord[] =>
  Array.from({ length: n }, make)

describe('交易信誉变异硬化（tradeReputation）', () => {
  it('金牌：分数 120 且纠纷率恰为 5% 仍是金牌（<= 而非 <）', () => {
    const rep = reputation([...times(19, () => R('completed')), R('disputed')])
    expect(rep.score).toBe(128)
    expect(rep.disputePct).toBe(5)
    expect(rep.badge).toBe('gold')
  })

  it('金牌：分数恰为 120 且零纠纷（>= 而非 >）', () => {
    expect(reputation(times(10, () => R('completed'))).badge).toBe('gold')
  })

  it('银牌：纠纷率恰为 15% 仍是银牌（<= 而非 <）', () => {
    const rep = reputation([...times(17, () => R('completed')), ...times(3, () => R('disputed'))])
    expect(rep.score).toBe(104)
    expect(rep.disputePct).toBe(15)
    expect(rep.badge).toBe('silver')
  })

  it('铜牌：分数恰为 80 且纠纷率恰为 25% 仍是铜牌（>= 与 <= 都取等）', () => {
    const rep = reputation([...times(15, () => R('completed')), ...times(5, () => R('disputed'))])
    expect(rep.score).toBe(80)
    expect(rep.disputePct).toBe(25)
    expect(rep.badge).toBe('bronze')
  })

  it('无记录时分数为 100 且是银牌（边界 100 取等）', () => {
    expect(reputation([]).score).toBe(100)
    expect(reputation([]).badge).toBe('silver')
  })

  it('分数下限为 0，大量纠纷不会得到负分', () => {
    expect(reputation(times(20, () => R('disputed'))).score).toBe(0)
  })

  it('纠纷率四舍五入：7 成 1 纠纷为 12.5%，取 13', () => {
    expect(reputation([...times(7, () => R('completed')), R('disputed')]).disputePct).toBe(13)
  })

  it('纠纷率 100% 直接是高风险', () => {
    const rep = reputation([R('disputed')])
    expect(rep.disputePct).toBe(100)
    expect(rep.badge).toBe('risky')
  })

  it('撤销的交易计入 cancelled 但不影响分数', () => {
    const rep = reputation([R('cancelled')])
    expect(rep.cancelled).toBe(1)
    expect(rep.score).toBe(100)
  })

  it('非对象记录与非字符串对手方被跳过', () => {
    const rep = reputation([null, 'x', { outcome: 'completed', counterparty: 5 }, R('completed')] as unknown as TradeRecord[])
    expect(rep.completed).toBe(1)
  })

  it('不传 selfId 时，对手方叫 me 的交易也照常计入', () => {
    expect(reputation([R('completed', 'me')]).completed).toBe(1)
  })

  it('selfId 为空串时仍按自交易过滤（空串对空串）', () => {
    expect(reputation([R('completed', '')], '').completed).toBe(0)
  })

  it('selfId 过滤只排除与自己的交易，不排除他人', () => {
    const rep = reputation([R('completed', 'me'), R('completed', 'bob')], 'me')
    expect(rep.completed).toBe(1)
  })
})
