import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelRequest, handleDuelAccept } from '../server/net'
import { DUEL_RANGE } from '../shared/duel'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(): Room {
  const room = new Room()
  room.addPlayer(newPlayer('a', '甲', 'jianshi', room.map), ctx('a'))
  room.addPlayer(newPlayer('b', '乙', 'jianshi', room.map), ctx('b'))
  return room
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('切磋应战失败要给挑战者反馈', () => {
  it('应战时走远了，挑战者也收到告吹说明', () => {
    const room = roomWith()
    handleDuelRequest(room, 'a', 'b')
    room.events = []
    room.players.get('b')!.x += DUEL_RANGE + 50

    handleDuelAccept(room, 'b')

    expect(room.duelOf('a')).toBe(null)
    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('走远'))).toBe(true)
  })

  it('距离够时照常开打，不掺入这条提示', () => {
    const room = roomWith()
    handleDuelRequest(room, 'a', 'b')
    room.events = []

    handleDuelAccept(room, 'b')

    expect(room.duelOf('a')).not.toBe(null)
    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('太远'))).toBe(false)
  })
})
