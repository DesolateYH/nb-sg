import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleUseItem } from '../server/net'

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
  return { room, p }
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => e.text as string)

describe('用道具点到空的子', () => {
  it('给出「这一格是空的」提示，而不是点了没反应', () => {
    const { room } = setup()
    handleUseItem(room, 'p1', 3)
    expect(notices(room).some((t) => t.includes('空的'))).toBe(true)
  })

  it('格子里有可使用的道具时照常用，不掺入这条提示', () => {
    const { room, p } = setup()
    p.inventory.push({ itemId: 'jinchuangyao', count: 1 })
    p.hp = 1
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBeGreaterThan(1)
    expect(notices(room).some((t) => t.includes('空的'))).toBe(false)
  })
})
