import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopSell } from '../server/net'
import { addItem } from '../server/inventory'
import { MERCHANT } from '../shared/npc'
import { countOf } from '../server/inventory'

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
  return { room, p }
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => e.text as string)

describe('卖出数量不足的反馈', () => {
  it('想卖的比持有量多时说明「不够」，而不是像没点到一样', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 2)
    const wuzhuBefore = p.wuzhu

    handleShopSell(room, 'p1', 0, 5)

    expect(countOf(p, 'diaopi')).toBe(2)
    expect(p.wuzhu).toBe(wuzhuBefore)
    expect(notices(room).some((t) => t.includes('不够'))).toBe(true)
  })

  it('数量够时照常卖出，不掺入这条提示', () => {
    const { room, p } = setup()
    addItem(p, 'diaopi', 5)

    handleShopSell(room, 'p1', 0, 5)

    expect(countOf(p, 'diaopi')).toBe(0)
    expect(p.wuzhu).toBeGreaterThan(0)
    expect(notices(room).some((t) => t.includes('不够'))).toBe(false)
  })
})
