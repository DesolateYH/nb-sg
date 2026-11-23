import { describe, it, expect } from 'vitest'
import {
  openTrade, propose, confirm, cancel, confirmationsValid,
  type TradeSession, type TradeParty,
} from '../shared/playerTradeFlow'

const offerA = { wuzhu: 100, items: [{ itemId: 'jinchuangyao' as const, count: 2 }] }
const offerB = { wuzhu: 50, items: [{ itemId: 'xiaoducang' as const, count: 3 }] }

describe('playerTradeFlow — 面对面交易确认状态机', () => {
  it('opens in negotiating with empty offers and no confirmations', () => {
    const s = openTrade()
    expect(s.phase).toBe('negotiating')
    expect(s.a).toEqual({ offer: { wuzhu: 0, items: [] }, revision: 0, confirmedRev: null })
    expect(s.b).toEqual({ offer: { wuzhu: 0, items: [] }, revision: 0, confirmedRev: null })
    expect(confirmationsValid(s)).toBe(false)
  })

  it('reaches done only after both parties confirm', () => {
    let s = openTrade()
    s = propose(s, 'a', offerA)
    s = propose(s, 'b', offerB)
    s = confirm(s, 'a')
    expect(s.phase).toBe('confirming')
    expect(confirmationsValid(s)).toBe(false)
    s = confirm(s, 'b')
    expect(s.phase).toBe('done')
    expect(confirmationsValid(s)).toBe(true)
  })

  it('invalidates both confirmations when either offer changes after a confirm (anti-scam)', () => {
    let s = openTrade()
    s = propose(s, 'a', offerA)
    s = propose(s, 'b', offerB)
    s = confirm(s, 'a') // a 已确认
    const before = s
    s = propose(s, 'b', { wuzhu: 999, items: [{ itemId: 'diaopi', count: 1 }] })
    expect(before.a.confirmedRev).toBe(before.a.revision) // 不改入参
    expect(s.a.confirmedRev).toBeNull() // a 的确认被作废
    expect(s.b.confirmedRev).toBeNull()
    expect(s.phase).toBe('negotiating')
    expect(confirmationsValid(s)).toBe(false)
    // 必须双方重新确认才能成交
    s = confirm(s, 'a')
    expect(s.phase).toBe('confirming')
    s = confirm(s, 'b')
    expect(s.phase).toBe('done')
  })

  it('treats an unchanged propose as a no-op so a confirmed deal is not reset', () => {
    let s = openTrade()
    s = propose(s, 'a', offerA)
    s = confirm(s, 'a')
    const same = propose(s, 'a', offerA)
    expect(same).toBe(s)
    expect(same.a.confirmedRev).toBe(same.a.revision)
  })

  it('ignores actions after done, ignores cancel on a cancelled session, and ignores bad party', () => {
    let s = openTrade()
    s = propose(s, 'a', offerA)
    s = propose(s, 'b', offerB)
    s = confirm(s, 'a')
    s = confirm(s, 'b')
    expect(s.phase).toBe('done')
    expect(propose(s, 'a', offerA)).toBe(s)
    expect(confirm(s, 'b')).toBe(s)
    expect(cancel(s)).toBe(s)
    const c = cancel(openTrade())
    expect(c.phase).toBe('cancelled')
    expect(cancel(c)).toBe(c)
    expect(propose(c, 'a', offerA)).toBe(c)
    const bad = openTrade()
    expect(propose(bad, 'x' as TradeParty, offerA)).toBe(bad)
    expect(confirm(bad, 'x' as TradeParty)).toBe(bad)
  })

  it('sanitizes malformed offers: negative/NaN wuzhu, bad counts, unknown and prototype item ids', () => {
    let s = openTrade()
    s = propose(s, 'a', {
      wuzhu: -5,
      items: [
        { itemId: 'jinchuangyao', count: 2 },
        { itemId: 'not_a_real_item', count: 1 },
        { itemId: '__proto__', count: 1 },
        { itemId: 'diaopi', count: -3 },
        { itemId: 'diaopi', count: NaN },
        { itemId: 'diaopi', count: 1.5 },
        null,
      ],
    } as never)
    expect(s.a.offer.wuzhu).toBe(0)
    expect(s.a.offer.items).toEqual([{ itemId: 'jinchuangyao', count: 2 }])
    s = propose(s, 'b', { wuzhu: NaN, items: undefined } as never)
    expect(s.b.offer).toEqual({ wuzhu: 0, items: [] })
  })

  it('records a distinct revision per changed offer', () => {
    let s = openTrade()
    s = propose(s, 'a', offerA)
    expect(s.a.revision).toBe(1)
    s = propose(s, 'a', { wuzhu: 200, items: [] })
    expect(s.a.revision).toBe(2)
    expect(s.b.revision).toBe(0)
    const t: TradeSession = s
    expect(t.a.revision).toBe(2)
  })
})
