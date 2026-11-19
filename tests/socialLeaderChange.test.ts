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

function party(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) room.addPlayer(newPlayer(id, `${id}甲`, 'jianshi', room.map), ctx(id))
  for (let i = 1; i < ids.length; i++) {
    handlePartyInvite(room, ids[0], ids[i])
    handlePartyAccept(room, ids[i])
  }
  room.events = []
  return room
}

const notices = (room: Room): { playerId: string; text: string }[] => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text } as const))

describe('队长离队的播报', () => {
  it('队长离队后，留下的队员知道谁接任队长', () => {
    const room = party(['a', 'b', 'c'])
    handlePartyLeave(room, 'a')
    expect(notices(room)).toEqual([
      { playerId: 'a', text: '已退出队伍' },
      { playerId: 'b', text: 'a甲 离开了队伍' },
      { playerId: 'b', text: 'b甲 成为队长' },
      { playerId: 'c', text: 'a甲 离开了队伍' },
      { playerId: 'c', text: 'b甲 成为队长' },
    ])
    expect(room.partyOf('b')[0]).toBe('b')
  })

  it('普通队员离队不播报换队长 —— 队长没变', () => {
    const room = party(['a', 'b', 'c'])
    handlePartyLeave(room, 'b')
    expect(notices(room)).toEqual([
      { playerId: 'b', text: '已退出队伍' },
      { playerId: 'a', text: 'b甲 离开了队伍' },
      { playerId: 'c', text: 'b甲 离开了队伍' },
    ])
  })

  it('队长离队但只剩一人时队伍解散，不再播报接任', () => {
    const room = party(['a', 'b'])
    handlePartyLeave(room, 'a')
    expect(notices(room)).toEqual([
      { playerId: 'a', text: '已退出队伍' },
      { playerId: 'b', text: 'a甲 离开了队伍' },
      { playerId: 'b', text: '队伍已解散' },
    ])
    expect(room.inParty('b')).toBe(false)
  })

  it('没在队里的人调用退队不产生任何播报', () => {
    const room = party(['a', 'b', 'c'])
    handlePartyLeave(room, 'z')
    expect(notices(room)).toEqual([])
  })

  it('有人断线后队长离队，接任者照常播报且不抛错', () => {
    const room = party(['a', 'b', 'c', 'd'])
    room.removePlayer('b')
    room.events = []
    handlePartyLeave(room, 'a')
    expect(notices(room)).toEqual([
      { playerId: 'a', text: '已退出队伍' },
      { playerId: 'c', text: 'a甲 离开了队伍' },
      { playerId: 'c', text: 'c甲 成为队长' },
      { playerId: 'd', text: 'a甲 离开了队伍' },
      { playerId: 'd', text: 'c甲 成为队长' },
    ])
  })
})
