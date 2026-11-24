import { describe, it, expect } from 'vitest'
import {
  OASES,
  duneHeightAt,
  duneResistanceAt,
  nearestOasis,
  desertTravelCost,
} from '../shared/world/desertExpanse'
import { MAP_W, MAP_H } from '../shared/constants'

describe('duneHeightAt 沙丘高度场', () => {
  it('由坐标确定性派生，取值有界且两次调用一致', () => {
    for (const [x, y] of [[0, 0], [1234, 5678], [4800, 4800], [MAP_W, MAP_H]] as const) {
      const h = duneHeightAt(x, y)
      expect(Number.isFinite(h)).toBe(true)
      expect(h).toBeGreaterThanOrEqual(-1)
      expect(h).toBeLessThanOrEqual(1)
      expect(h).toBe(duneHeightAt(x, y))
    }
  })

  it('不同位置有不同的丘高，不是一条常数', () => {
    const heights = new Set<number>()
    for (let x = 0; x < MAP_W; x += 200) heights.add(duneHeightAt(x, 1000))
    expect(heights.size).toBeGreaterThan(10)
  })
})

describe('duneResistanceAt 跋涉阻力', () => {
  it('恒不小于 1 且有限：沙丘只会让路更难走', () => {
    for (let x = 0; x < MAP_W; x += 300) {
      const r = duneResistanceAt(x, 2000)
      expect(Number.isFinite(r)).toBe(true)
      expect(r).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('OASES 绿洲表', () => {
  it('有若干绿洲，id 唯一、坐标在图内、补给为正', () => {
    expect(OASES.length).toBeGreaterThanOrEqual(3)
    expect(new Set(OASES.map((o) => o.id)).size).toBe(OASES.length)
    for (const o of OASES) {
      expect(o.name.length).toBeGreaterThan(0)
      expect(o.x).toBeGreaterThanOrEqual(0)
      expect(o.x).toBeLessThanOrEqual(MAP_W)
      expect(o.y).toBeGreaterThanOrEqual(0)
      expect(o.y).toBeLessThanOrEqual(MAP_H)
      expect(o.water).toBeGreaterThan(0)
    }
  })
})

describe('nearestOasis 最近绿洲', () => {
  it('站在绿洲上，最近的就是自己，距离 0', () => {
    for (const o of OASES) {
      const found = nearestOasis(o.x, o.y)
      expect(found?.oasis.id).toBe(o.id)
      expect(found?.distance).toBe(0)
    }
  })

  it('两点之间取更近的那一座', () => {
    const a = OASES[0]
    const b = OASES[1]
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    const found = nearestOasis(mid.x, mid.y)
    expect(found).not.toBeNull()
    expect(found!.distance).toBeLessThanOrEqual(
      Math.hypot(a.x - b.x, a.y - b.y) / 2,
    )
  })
})

describe('desertTravelCost 跋涉代价', () => {
  it('代价随距离增长，来回路费相同', () => {
    const short = desertTravelCost(0, 0, 100, 0)
    const long = desertTravelCost(0, 0, 1000, 0)
    expect(short).toBeGreaterThan(0)
    expect(long).toBeGreaterThan(short)
    expect(desertTravelCost(0, 0, 1000, 0)).toBe(long)
    expect(desertTravelCost(1000, 0, 0, 0)).toBe(long)
  })

  it('代价不低于直线距离（阻力只增不减）', () => {
    for (const [x, y] of [[0, 0], [100, 200], [4800, 4800]] as const) {
      const dist = Math.hypot(x, y)
      const cost = desertTravelCost(0, 0, x, y)
      expect(cost).toBeGreaterThanOrEqual(dist)
    }
  })
})
