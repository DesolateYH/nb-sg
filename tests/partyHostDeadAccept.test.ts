import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handlePartyInvite, handlePartyAccept } from '../server/net'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(names: [string, string][]): Room {
  const room = new Room()
  for (const [id, nickname] of names) {
    room.addPlayer(newPlayer(id, nickname, 'jianshi', room.map), ctx(id))
  }
  return room
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('邀请人倒下后的接受', () => {
  it('死者发出的邀请不能再把人拉进队伍，邀请保留，并给接受者一句解释', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    handlePartyInvite(room, 'a', 'b')
    room.players.get('a')!.dead = true

    handlePartyAccept(room, 'b')

    expect(room.inParty('b')).toBe(false)
    expect(room.invites.get('b')).toBe('a')
    expect(notices(room).some((n) => n.playerId === 'b' && n.text.includes('倒下'))).toBe(true)
  })

  it('邀请人活着时照常成队，不掺入这条提示', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    handlePartyInvite(room, 'a', 'b')

    handlePartyAccept(room, 'b')

    expect(room.partyOf('a')).toEqual(['a', 'b'])
    expect(notices(room).some((n) => n.text.includes('倒下'))).toBe(false)
  })
})
