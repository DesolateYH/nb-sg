import { describe, it, expect } from 'vitest'
import {
  snapshotSlots,
  planConsumes,
  applyConsumePlan,
  type SlotIntent,
} from '../server/slotBatch'
import { newPlayer, Room } from '../server/room'
import type { PlayerState } from '../shared/types'

function player(): PlayerState {
  return newPlayer('p1', '甲', 'jianshi', new Room().map)
}

describe('snapshotSlots 快照与下标对齐', () => {
  it('逐格复制，和背包下标一一对应；改原背包不影响快照', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
    ]
    const snap = snapshotSlots(p)
    expect(snap).toEqual([
      { itemId: 'jinchuangyao', count: 1, valid: true },
      { itemId: 'zhusun', count: 3, valid: true },
    ])
    p.inventory[1].count = 99
    expect(snap[1].count).toBe(3)
  })
})

describe('同 tick 多槽位消费', () => {
  it('前一条把格子 splice 掉，后一条仍作用于快照里那一格，不串行错位', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 2 },
    ]
    const snap = snapshotSlots(p)
    const intents: SlotIntent[] = [{ slot: 0, n: 1 }, { slot: 1, n: 1 }]
    const plan = planConsumes(snap, intents)
    expect(plan.ok).toBe(true)
    const result = applyConsumePlan(p, plan)
    expect(result.ok).toBe(true)
    expect(result.applied).toBe(2)
    // 正确的是金创药那格消失、竹笋少一件；错位的做法会把后一条打到鹿茸上
    expect(p.inventory).toEqual([
      { itemId: 'zhusun', count: 2 },
      { itemId: 'lugen', count: 2 },
    ])
  })

  it('步骤按快照下标从大到小排，splice 不会挪动还没处理的格子', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 1 },
      { itemId: 'lugen', count: 1 },
    ]
    const plan = planConsumes(snapshotSlots(p), [
      { slot: 0, n: 1 }, { slot: 2, n: 1 }, { slot: 1, n: 1 },
    ])
    expect(plan.ok).toBe(true)
    expect(plan.steps.map((s) => s.slot)).toEqual([2, 1, 0])
    expect(plan.steps.map((s) => s.removesSlot)).toEqual([true, true, true])
    applyConsumePlan(p, plan)
    expect(p.inventory).toHaveLength(0)
  })

  it('计划记录每步的目标 itemId 与快照数量，来自同一帧快照', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 2 }, { itemId: 'lugen', count: 1 }]
    const plan = planConsumes(snapshotSlots(p), [{ slot: 1, n: 1 }])
    expect(plan.steps).toEqual([
      { slot: 1, itemId: 'lugen', n: 1, removesSlot: true, snapshotCount: 1 },
    ])
  })

  it('快照之后该格数量变了就整笔拒绝，不按旧快照多扣或整格移走', () => {
    const p = player()
    p.inventory = [{ itemId: 'jinchuangyao', count: 1 }]
    const plan = planConsumes(snapshotSlots(p), [{ slot: 0, n: 1 }])
    // 快照之后别人往这格补了货：当前是 5 件，不再是快照那一刻的 1 件
    p.inventory[0].count = 5
    const result = applyConsumePlan(p, plan)
    expect(result.ok).toBe(false)
    expect(result.applied).toBe(0)
    expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 5 }])
  })
})
