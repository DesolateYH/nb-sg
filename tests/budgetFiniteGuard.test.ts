import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { runTick } from '../server/loop'
import { MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC } from '../shared/constants'

function ctx(): ClientCtx {
  return {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function makeRoom(budget: { inputBudget: number; cmdBudget: number }) {
  const room = new Room()
  room.addPlayer(newPlayer('p1', '甲', 'jianshi', room.map), { ...ctx(), ...budget })
  return room
}

describe('tick 配额回充的有限性守门', () => {
  it('非有限配额被重置而不是永久卡住这条连接', () => {
    const room = makeRoom({ inputBudget: NaN, cmdBudget: Infinity })
    runTick(room)
    const c = room.clients.get('p1')!
    expect(Number.isFinite(c.inputBudget)).toBe(true)
    expect(Number.isFinite(c.cmdBudget)).toBe(true)
    expect(c.inputBudget).toBeLessThanOrEqual(MAX_INPUTS_PER_SEC)
    expect(c.cmdBudget).toBeLessThanOrEqual(MAX_CMDS_PER_SEC)
  })

  it('合法配额按原速率回充并夹在上限', () => {
    const room = makeRoom({ inputBudget: 0, cmdBudget: 0 })
    runTick(room)
    const c = room.clients.get('p1')!
    expect(c.inputBudget).toBeCloseTo(MAX_INPUTS_PER_SEC / 20)
    expect(c.cmdBudget).toBeCloseTo(MAX_CMDS_PER_SEC / 20)
  })
})
