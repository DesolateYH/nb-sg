import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopBuy } from '../server/net'
import { MERCHANT, STOCK } from '../shared/npc'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = MERCHANT.x
  p.y = MERCHANT.y
  p.wuzhu = 9999
  return { room, p }
}

const firstStockItem = () => Object.keys(STOCK)[0] as keyof typeof STOCK

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => e.text as string)

describe('买入数量的守门', () => {
  it(' count 为 0 时不误报「背包已满」，也不扣钱不加货', () => {
    const { room, p } = setup()
    const before = p.wuzhu
    const item = firstStockItem()

    handleShopBuy(room, 'p1', item, 0)

    expect(p.wuzhu).toBe(before)
    expect(p.inventory.length).toBe(0)
    expect(notices(room).some((t) => t.includes('背包'))).toBe(false)
    expect(notices(room).some((t) => t.includes('数量'))).toBe(true)
  })

  it('负数与 NaN 同样被挡下', () => {
    const item = firstStockItem()
    for (const bad of [-1, NaN]) {
      const { room, p } = setup()
      handleShopBuy(room, 'p1', item, bad)
      expect(notices(room).some((t) => t.includes('数量'))).toBe(true)
      expect(p.wuzhu).toBeGreaterThanOrEqual(0)
    }
  })

  it('合法数量照常买入，不掺入这条提示', () => {
    const { room, p } = setup()
    const item = firstStockItem()
    handleShopBuy(room, 'p1', item, 1)
    expect(p.inventory.length).toBe(1)
    expect(notices(room).some((t) => t.includes('数量'))).toBe(false)
  })
})
