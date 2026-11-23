import { describe, it, expect } from 'vitest'
import {
  productionCycleS,
  producerYield,
  grow,
  productionTotals,
  collectProduction,
} from '../shared/homestead/production'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1, gx = 0, gy = 0): PlacedBuilding => ({ id, gx, gy, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园种植与养殖', () => {
  it('周期受风水加速但保底 10 秒；坏风水不放大', () => {
    expect(productionCycleS(b('liangtian'), 1000)).toBe(60)
    expect(productionCycleS(b('liangtian'), 1200)).toBe(50)
    expect(productionCycleS(b('guoyuan'), 1200)).toBe(63)
    expect(productionCycleS(b('liangtian'), 0)).toBe(60)
    expect(productionCycleS(b('liangtian'), Number.NaN)).toBe(60)
    expect(productionCycleS(b('liangtian'), -5)).toBe(60)
  })

  it('每级多产 1 个，加成每 100‰ 多产 1 个；非产出建筑为 0', () => {
    expect(producerYield(b('liangtian', 1), 1000)).toEqual({ item: 'zhusun', count: 2 })
    expect(producerYield(b('liangtian', 2), 1000).count).toBe(3)
    expect(producerYield(b('liangtian', 3), 1000).count).toBe(4)
    expect(producerYield(b('liangtian', 1), 1200).count).toBe(4)
    expect(producerYield(b('changshe', 1), 1000)).toEqual({ item: 'dongwupi', count: 1 })
    expect(producerYield(b('zhuzhai'), 1000).count).toBe(0)
    expect(producerYield(null as never, 1000).count).toBe(0)
    expect(producerYield(b('liangtian'), Number.NaN).count).toBe(0)
  })

  it('grow 累计整秒得到成熟轮数与余秒；坏输入归零不抛异常', () => {
    expect(grow(0, 59, 60)).toEqual({ cycles: 0, restS: 59 })
    expect(grow(0, 60, 60)).toEqual({ cycles: 1, restS: 0 })
    expect(grow(40, 40, 60)).toEqual({ cycles: 1, restS: 20 })
    expect(grow(30, 150, 60)).toEqual({ cycles: 3, restS: 0 })
    expect(grow(Number.NaN, 10, 60)).toEqual({ cycles: 0, restS: 0 })
    expect(grow(0, -5, 60)).toEqual({ cycles: 0, restS: 0 })
    expect(grow(0, 10, 0)).toEqual({ cycles: 0, restS: 0 })
    expect(grow(1.5, 10, 60)).toEqual({ cycles: 0, restS: 0 })
  })

  it('productionTotals 按物品聚合，同类建筑合并计数，结果可复现', () => {
    const l = home([b('liangtian', 1, 0, 0), b('liangtian', 2, 3, 0), b('changshe', 1, 6, 0)])
    expect(productionTotals(l, 1000, 1000)).toEqual([
      { item: 'zhusun', count: 5 },
      { item: 'dongwupi', count: 1 },
    ])
    expect(productionTotals(home([]), 1000, 1000)).toEqual([])
    expect(productionTotals(null as never, 1000, 1000)).toEqual([])
  })

  it('collectProduction 按建筑各自周期推进 carry，聚合产出且返回新 carry', () => {
    const l = home([b('liangtian', 1, 0, 0), b('changshe', 1, 3, 0)])
    const r = collectProduction(l, [0, 0], 90, 1000, 1000)
    expect(r.gains).toEqual([
      { item: 'zhusun', count: 2 },
      { item: 'dongwupi', count: 1 },
    ])
    expect(r.carry).toEqual([30, 0])
    expect(l.buildings).toHaveLength(2)
  })

  it('collectProduction 的 carry 长度不足/多余都安全，坏数组不崩', () => {
    const l = home([b('liangtian', 1, 0, 0)])
    expect(collectProduction(l, [], 60, 1000, 1000).carry).toEqual([0])
    expect(collectProduction(l, [5, 999, Number.NaN], 60, 1000, 1000).carry).toEqual([5])
    expect(collectProduction(home([]), null as never, 60, 1000, 1000)).toEqual({ gains: [], carry: [] })
    expect(collectProduction(l, [0], Number.NaN, 1000, 1000).gains).toEqual([])
  })
})
