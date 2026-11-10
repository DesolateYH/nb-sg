import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { tickDuels } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function duelRoom() {
  const room = new Room()
  const a = newPlayer('a', '甲', 'jianshi', room.map)
  const b = newPlayer('b', '乙', 'haojie', room.map)
  a.x = 1200; a.y = 1200
  b.x = 1240; b.y = 1200
  room.addPlayer(a, ctx('a'))
  room.addPlayer(b, ctx('b'))
  handleDuelRequest(room, 'a', 'b')
  handleDuelAccept(room, 'b')
  return { room, a, b }
}

describe('切磋收场与死亡', () => {
  it('被打死的人不因为收场把血还原 —— 死人该保持 0 血直到复活', () => {
    const { room, b } = duelRoom()
    const hp0 = b.hp
    expect(room.duelOf('a')).not.toBeNull()
    // 切磋里被怪打死：血归零、进入复活倒计时
    b.hp = 0
    b.dead = true
    b.respawn = 3

    tickDuels(room)

    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(b.dead).toBe(true)
    expect(b.hp).toBe(0)
    expect(hp0).toBeGreaterThan(0)
  })
})
