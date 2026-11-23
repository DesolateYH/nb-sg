import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopBuy } from '../server/net'
import { MERCHANT, STOCK } from '../shared/npc'
import { countOf } from '../server/inventory'

function setup(wuzhu: number) {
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
  p.wuzhu = wuzhu
  return { room, p }
}

const ITEM = Object.keys(STOCK)[0] as keyof typeof STOCK
const PRICE = STOCK[ITEM] ?? 0

describe('买入费用的数值守门', () => {
  it('五铢非有限时不放行，不白拿商品', () => {
    const { room, p } = setup(NaN)
    handleShopBuy(room, 'p1', ITEM, 1)
    expect(countOf(p, ITEM)).toBe(0)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('五铢不够'))).toBe(true)
  })

  it('钱够时照常买入并扣款', () => {
    const { room, p } = setup(1000)
    handleShopBuy(room, 'p1', ITEM, 2)
    expect(countOf(p, ITEM)).toBe(2)
    expect(p.wuzhu).toBe(1000 - PRICE * 2)
  })
})
