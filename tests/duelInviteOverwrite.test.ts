import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelRequest } from '../server/net'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) {
    room.addPlayer(newPlayer(id, id, 'jianshi', room.map), ctx(id))
  }
  return room
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('切磋邀战被顶替', () => {
  it('第二个人抢先邀同一目标时，原挑战者收到说明', () => {
    const room = roomWith(['a', 'b', 'c'])
    handleDuelRequest(room, 'a', 'b')
    room.events = []

    handleDuelRequest(room, 'c', 'b')

    expect(room.duelInvites.get('b')).toBe('c')
    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('切磋'))).toBe(true)
  })

  it('同一人重复邀战不算顶替', () => {
    const room = roomWith(['a', 'b'])
    handleDuelRequest(room, 'a', 'b')
    room.events = []

    handleDuelRequest(room, 'a', 'b')

    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('被'))).toBe(false)
  })
})
