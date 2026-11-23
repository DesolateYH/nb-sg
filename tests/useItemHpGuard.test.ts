import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleUseItem } from '../server/net'
import { addItem } from '../server/inventory'

function setup(hp: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  addItem(p, 'jinchuangyao', 1)
  p.hp = hp
  return { room, p }
}

describe('用药前的生命守门', () => {
  it('生命非有限时不喝药，不把 NaN 留在血条上', () => {
    const { room, p } = setup(NaN)
    handleUseItem(room, 'p1', 0)
    expect(p.inventory).toHaveLength(1)
    // 这里只负责不让坏血量被药继续污染；修复由入场时的 restoreProfile 管
    expect(Number.isNaN(p.hp)).toBe(true)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('生命'))).toBe(true)
  })

  it('受伤时照常喝药并消耗一格', () => {
    const { room, p } = setup(10)
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBeGreaterThan(10)
    expect(p.inventory).toHaveLength(0)
  })
})
