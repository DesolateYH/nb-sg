import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopSell } from '../server/net'
import { MERCHANT, BUYBACK } from '../shared/npc'
import type { ItemId } from '../shared/types'

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.x = MERCHANT.x
  p.y = MERCHANT.y
  return { room, p }
}

const ITEM = Object.keys(BUYBACK)[0] as ItemId

describe('卖货数量的守门', () => {
  it('格子 count 坏掉时给出可读回音，而不是静默失败', () => {
    const { room, p } = setup()
    p.inventory = [{ itemId: ITEM, count: NaN }]
    handleShopSell(room, 'p1', 0, 1)
    expect(room.events.some((e) => e.type === 'notice'
      && (e as { text: string }).text.includes('不够'))).toBe(true)
  })

  it.each([0, -1, 1.5])('卖出数量为 %s（非正整数、库存够）时给出回音，而不是静默失败', (bad) => {
    const { room, p } = setup()
    p.inventory = [{ itemId: ITEM, count: 3 }]
    const before = p.wuzhu
    handleShopSell(room, 'p1', 0, bad)
    expect(p.wuzhu).toBe(before)
    expect(room.events.some((e) => e.type === 'notice'
      && (e as { text: string }).text.includes('卖出数量'))).toBe(true)
  })

  it('NaN 数量仍走原有的「五铢已达上限」提示，不被新守门覆盖', () => {
    const { room, p } = setup()
    p.inventory = [{ itemId: ITEM, count: 3 }]
    handleShopSell(room, 'p1', 0, NaN)
    expect(room.events.some((e) => e.type === 'notice'
      && (e as { text: string }).text.includes('五铢已达上限'))).toBe(true)
    expect(room.events.some((e) => e.type === 'notice'
      && (e as { text: string }).text.includes('卖出数量'))).toBe(false)
  })

  it('合法库存照常卖出并进账', () => {
    const { room, p } = setup()
    p.inventory = [{ itemId: ITEM, count: 3 }]
    const before = p.wuzhu
    handleShopSell(room, 'p1', 0, 2)
    expect(p.wuzhu).toBeGreaterThan(before)
  })
})
