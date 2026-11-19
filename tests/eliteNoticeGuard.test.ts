import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { killMob } from '../server/combatResolve'
import { newMob } from '../server/spawner'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

describe('精英击杀播报的名字', () => {
  it('原型链怪种不再让全场播报变成「undefined」', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    room.addPlayer(newPlayer('p2', '乙', 'jianshi', room.map), ctx('p2'))
    const m = newMob({ id: 'proto-elite', type: '__proto__' as never, x: 4800, y: 4800, elite: true })
    room.mobs.set(m.id, m)

    killMob(room, m, 'p1', () => 0.99)

    const notices = room.events
      .filter((e) => e.type === 'notice' && e.playerId !== 'p1')
      .map((e) => (e as { text?: string }).text ?? '')
    expect(notices.some((t) => t.includes('守关精英'))).toBe(true)
    expect(notices.some((t) => t.includes('undefined'))).toBe(false)
  })

  it('正常精英播报带真名', () => {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    room.addPlayer(newPlayer('p2', '乙', 'jianshi', room.map), ctx('p2'))
    const m = newMob({ id: 'real-elite', type: 'zhuyeqing', x: 4800, y: 4800, elite: true })
    room.mobs.set(m.id, m)

    killMob(room, m, 'p1', () => 0.99)

    const notices = room.events
      .filter((e) => e.type === 'notice' && e.playerId !== 'p1')
      .map((e) => (e as { text?: string }).text ?? '')
    expect(notices.some((t) => t.includes('竹叶青'))).toBe(true)
  })
})
