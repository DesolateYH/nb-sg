import { describe, it, expect } from 'vitest'
import { townsByTier, nearestTown } from '../shared/world/towns'
import { TOWNS, townOf } from '../shared/world/towns'
import { WAYSTATIONS } from '../shared/waystation'

describe('townsByTier 按等级筛城镇', () => {
  it('三层合计九座，分层与表一致', () => {
    const capital = townsByTier('capital')
    const town = townsByTier('town')
    const outpost = townsByTier('outpost')
    expect(capital).toHaveLength(1)
    expect(town).toHaveLength(4)
    expect(outpost).toHaveLength(4)
    expect(capital.length + town.length + outpost.length).toBe(TOWNS.length)
    expect(capital[0].id).toBe('cun')
  })

  it('未知层级返回空数组', () => {
    expect(townsByTier('nope' as never)).toEqual([])
  })
})

describe('nearestTown 找最近的城镇', () => {
  it('站在驿站坐标上找到自己', () => {
    for (const w of WAYSTATIONS) {
      expect(nearestTown(w.x, w.y)?.id).toBe(w.id)
    }
  })

  it('中心村坐标附近就近找到中心村', () => {
    const c = townOf('cun')!
    expect(nearestTown(c.x + 5, c.y - 5)?.id).toBe('cun')
  })

  it('非有限坐标返回 null，不抛错', () => {
    expect(nearestTown(NaN, 100)).toBeNull()
    expect(nearestTown(100, Infinity)).toBeNull()
  })
})
