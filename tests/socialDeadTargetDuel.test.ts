import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelRequest, handleDuelAccept } from '../server/net'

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

describe('向躺在地上的人邀战', () => {
  it('邀请人收到明确提示，不登记邀战', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('b')!.dead = true

    handleDuelRequest(room, 'a', 'b')

    expect(notices(room)).toEqual([
      { playerId: 'a', text: '乙 躺在地上，等他起来再切磋' },
    ])
    expect(room.duelInvites.has('b')).toBe(false)
  })

  it('躺着的人自己不能邀战，也不产生提示', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('a')!.dead = true
    room.players.get('b')!.dead = true

    handleDuelRequest(room, 'a', 'b')

    expect(notices(room)).toEqual([])
    expect(room.duelInvites.size).toBe(0)
  })

  it('目标活着时照常邀战并可开始切磋', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    handleDuelRequest(room, 'a', 'b')
    expect(room.duelInvites.get('b')).toBe('a')
    expect(notices(room).map((n) => n.text)).not.toContain('乙 躺在地上，等他起来再切磋')
    handleDuelAccept(room, 'b')
    expect(room.duelOf('a')?.foeId).toBe('b')
  })

  it('目标不存在时不产生提示', () => {
    const room = roomWith([['a', '甲']])
    handleDuelRequest(room, 'a', '不存在')
    expect(notices(room)).toEqual([])
  })

  it('复活后重新邀战可正常开始', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('b')!.dead = true
    handleDuelRequest(room, 'a', 'b')
    room.events = []
    room.players.get('b')!.dead = false

    handleDuelRequest(room, 'a', 'b')

    expect(room.duelInvites.get('b')).toBe('a')
    handleDuelAccept(room, 'b')
    expect(room.duelOf('b')?.foeId).toBe('a')
  })
})
