import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handlePartyInvite, handlePartyAccept, handleDuelRequest, handleDuelAccept } from '../server/net'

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
  .map((e) => e.text as string)

describe('倒下的人点接受/应战', () => {
  it('组队接受时自己倒着，收到「复活后才能接受」而不是沉默', () => {
    const room = roomWith()
    handlePartyInvite(room, 'a', 'b')
    room.events = []
    room.players.get('b')!.dead = true

    handlePartyAccept(room, 'b')

    expect(room.inParty('b')).toBe(false)
    expect(notices(room).some((t) => t.includes('复活'))).toBe(true)
  })

  it('切磋应战时自己倒着，同样收到说明', () => {
    const room = roomWith()
    handleDuelRequest(room, 'a', 'b')
    room.events = []
    room.players.get('b')!.dead = true

    handleDuelAccept(room, 'b')

    expect(room.duelOf('b')).toBe(null)
    expect(notices(room).some((t) => t.includes('复活'))).toBe(true)
  })

  it('活着时照常接受，不掺入这条提示', () => {
    const room = roomWith()
    handlePartyInvite(room, 'a', 'b')
    room.events = []
    handlePartyAccept(room, 'b')
    expect(room.inParty('b')).toBe(true)
    expect(notices(room).some((t) => t.includes('复活'))).toBe(false)
  })
})
