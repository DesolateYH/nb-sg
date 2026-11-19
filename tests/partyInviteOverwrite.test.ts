import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handlePartyInvite } from '../server/net'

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
    room.addPlayer(newPlayer(id, `${id} nickname`, 'jianshi', room.map), ctx(id))
  }
  return room
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('组队邀请被顶替', () => {
  it('第二个人抢先邀请同一目标时，原来那位收到说明，而不是白等', () => {
    const room = roomWith(['a', 'b', 'c'])
    handlePartyInvite(room, 'a', 'b')
    room.events = []

    handlePartyInvite(room, 'c', 'b')

    expect(room.invites.get('b')).toBe('c')
    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('邀请'))).toBe(true)
  })

  it('同一个人重复邀请不算顶替，不给旧邀请人添一条提示', () => {
    const room = roomWith(['a', 'b'])
    handlePartyInvite(room, 'a', 'b')
    room.events = []

    handlePartyInvite(room, 'a', 'b')

    expect(notices(room).some((n) => n.playerId === 'a' && n.text.includes('被'))).toBe(false)
  })

  it('没有旧邀请时不产生顶替提示', () => {
    const room = roomWith(['a', 'b'])
    handlePartyInvite(room, 'a', 'b')
    expect(notices(room).some((n) => n.playerId !== 'a' && n.playerId !== 'b')).toBe(false)
  })
})
