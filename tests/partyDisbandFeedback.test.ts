import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handlePartyInvite, handlePartyAccept, handlePartyLeave } from '../server/net'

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

function formParty(room: Room, ids: string[]) {
  for (const id of ids.slice(1)) {
    handlePartyInvite(room, ids[0], id)
    handlePartyAccept(room, id)
  }
  room.events = []
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('队伍解散的反馈', () => {
  it('两人队有人退出，剩下那位被告知队伍已解散', () => {
    const room = roomWith(['a', 'b'])
    formParty(room, ['a', 'b'])

    handlePartyLeave(room, 'a')

    expect(room.inParty('b')).toBe(false)
    expect(notices(room).some((n) => n.playerId === 'b' && n.text.includes('解散'))).toBe(true)
  })

  it('三人队走一个没解散，不掺入解散提示', () => {
    const room = roomWith(['a', 'b', 'c'])
    formParty(room, ['a', 'b', 'c'])

    handlePartyLeave(room, 'a')

    expect(room.inParty('b')).toBe(true)
    expect(notices(room).some((n) => n.text.includes('解散'))).toBe(false)
  })
})
