import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleShopSell } from '../server/net'
import { MERCHANT } from '../shared/npc'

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

describe('卖货点到空格子', () => {
  it('给出「这一格是空的」提示', () => {
    const { room } = setup()
    handleShopSell(room, 'p1', 2, 1)
    expect(notices(room).some((t) => t.includes('空的'))).toBe(true)
  })

  it('格里有货时照常卖，不掺入这条提示', () => {
    const { room, p } = setup()
    p.inventory.push({ itemId: 'diaopi', count: 2 })
    handleShopSell(room, 'p1', 0, 1)
    expect(p.inventory[0].count).toBe(1)
    expect(notices(room).some((t) => t.includes('空的'))).toBe(false)
  })
})
