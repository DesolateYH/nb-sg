import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleEquip } from '../server/net'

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

describe('穿戴点到空格子', () => {
  it('给出「这一格是空的」提示', () => {
    const { room } = setup()
    handleEquip(room, 'p1', 2)
    expect(notices(room).some((t) => t.includes('空的'))).toBe(true)
  })

  it('格里有装备时照常穿，不掺入这条提示', () => {
    const { room, p } = setup()
    p.inventory.push({ itemId: 'tiejian', count: 1 })
    handleEquip(room, 'p1', 0)
    expect(p.equipped.weapon).toBe('tiejian')
    expect(notices(room).some((t) => t.includes('空的'))).toBe(false)
  })
})
