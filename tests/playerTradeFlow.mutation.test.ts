import { describe, expect, it } from 'vitest'
import { confirmationsValid, openTrade, propose } from '../shared/playerTradeFlow'
import type { TradeSession } from '../shared/playerTradeFlow'

const EMPTY = { wuzhu: 0, items: [] }

describe('playerTradeFlow 变异硬化：报价洗净、报价变动判定与确认有效性', () => {
  it('null 报价按空报价处理，不抛错、不改版本号', () => {
    expect(propose(openTrade(), 'a', null).a.revision).toBe(0)
  })

  it('合法的五铢数额原样保留（只有非数字才归零）', () => {
    expect(propose(openTrade(), 'a', { wuzhu: 50, items: [] }).a.offer.wuzhu).toBe(50)
  })

  it('数量为 0 的物品被丢弃', () => {
    const s = propose(openTrade(), 'a', { wuzhu: 0, items: [{ itemId: 'jinchuangyao', count: 0 }] })
    expect(s.a.offer.items).toEqual([])
  })

  it('同一物品数量变化、或换成另一物品，都算报价变动并递增版本号', () => {
    const one = propose(openTrade(), 'a', { wuzhu: 0, items: [{ itemId: 'jinchuangyao', count: 1 }] })
    const two = propose(one, 'a', { wuzhu: 0, items: [{ itemId: 'jinchuangyao', count: 2 }] })
    expect(two.a.revision).toBe(2)
    const other = propose(two, 'a', { wuzhu: 0, items: [{ itemId: 'diaopi', count: 2 }] })
    expect(other.a.revision).toBe(3)
  })

  it('已取消的交易即使双方都标了确认，也不算成交有效', () => {
    const s: TradeSession = {
      phase: 'cancelled',
      a: { offer: EMPTY, revision: 0, confirmedRev: 0 },
      b: { offer: EMPTY, revision: 0, confirmedRev: 0 },
    }
    expect(confirmationsValid(s)).toBe(false)
  })

  it('一方确认后又改过报价（确认版本与当前版本不一致）时不算成交有效', () => {
    const s: TradeSession = {
      phase: 'confirming',
      a: { offer: EMPTY, revision: 0, confirmedRev: 0 },
      b: { offer: EMPTY, revision: 1, confirmedRev: 0 },
    }
    expect(confirmationsValid(s)).toBe(false)
  })
})
