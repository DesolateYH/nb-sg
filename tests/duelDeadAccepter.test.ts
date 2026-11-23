import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { spawnAllMobs } from '../server/spawner'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  spawnAllMobs(room)
  const a = newPlayer('p1', '甲', 'jianshi', room.map)
  const b = newPlayer('p2', '乙', 'haojie', room.map)
  room.addPlayer(a, ctx('p1'))
  room.addPlayer(b, ctx('p2'))
  a.x = 1200; a.y = 1200
  b.x = 1240; b.y = 1200
  return { room, a, b }
}

describe('切磋邀请在应战者死亡期间的留存', () => {
  it('躺着时误点应战不该吞掉邀请，复活后仍能接受同一封', () => {
    const { room, b } = setup()
    handleDuelRequest(room, 'p1', 'p2')
    expect(room.duelInvites.get('p2')).toBe('p1')

    b.dead = true
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p2')).toBeNull()
    // 与 handlePartyAccept / handleDuelDecline 同一条规矩：
    // 死人不能做社交决定，但邀请要留着等复活
    expect(room.duelInvites.get('p2')).toBe('p1')

    b.dead = false
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')?.foeId).toBe('p2')
    expect(room.duelOf('p2')?.foeId).toBe('p1')
  })

  it('发起人在邀请期间死亡再复活，也应战得起来', () => {
    const { room, a } = setup()
    handleDuelRequest(room, 'p1', 'p2')

    a.dead = true
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p2')).toBeNull()
    expect(room.duelInvites.get('p2')).toBe('p1')

    a.dead = false
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')?.foeId).toBe('p2')
  })
})
