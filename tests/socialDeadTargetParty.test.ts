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

const notices = (room: Room): { playerId: string; text: string }[] => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text } as const))

describe('邀请躺在地上的人组队', () => {
  it('邀请人收到明确提示，而不是静默失败', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('b')!.dead = true

    handlePartyInvite(room, 'a', 'b')

    expect(notices(room)).toEqual([
      { playerId: 'a', text: '乙 躺在地上，等他起来再邀请' },
    ])
    expect(room.invites.has('b')).toBe(false)
  })

  it('躺着的人自己不能发起邀请，也不产生提示', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('a')!.dead = true
    room.players.get('b')!.dead = true

    handlePartyInvite(room, 'a', 'b')

    expect(notices(room)).toEqual([])
    expect(room.invites.size).toBe(0)
  })

  it('目标活着时照常发出邀请，不掺入这条新提示', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    handlePartyInvite(room, 'a', 'b')
    expect(room.invites.get('b')).toBe('a')
    expect(notices(room).map((n) => n.text)).not.toContain('乙 躺在地上，等他起来再邀请')
    handlePartyAccept(room, 'b')
    expect(room.partyOf('a')).toEqual(['a', 'b'])
  })

  it('目标不存在时不产生提示', () => {
    const room = roomWith([['a', '甲']])
    handlePartyInvite(room, 'a', '不存在')
    expect(notices(room)).toEqual([])
  })

  it('复活后同一封邀请仍可正常发出（提示不影响后续邀请）', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('b')!.dead = true
    handlePartyInvite(room, 'a', 'b')
    room.events = []
    room.players.get('b')!.dead = false

    handlePartyInvite(room, 'a', 'b')

    expect(room.invites.get('b')).toBe('a')
    handlePartyAccept(room, 'b')
    expect(room.partyOf('b')).toEqual(['a', 'b'])
  })
})
