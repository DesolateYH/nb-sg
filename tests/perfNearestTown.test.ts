import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearestTown, TOWNS } from '../shared/world/towns'

/**
 * 性能：nearestTown 对全部城镇开方只为与当前最优比大小；
 * 当前最优确定后一轴已拉开的城镇不可能更近，可跳过开方。
 */
afterEach(() => vi.restoreAllMocks())

describe('nearestTown 当前最优轴早退', () => {
  it('选出的城镇与逐点开方的旧结果一致', () => {
    let expected = TOWNS[0]!
    for (const t of TOWNS) {
      if (Math.hypot(t.x - 1000, t.y - 2000) < Math.hypot(expected.x - 1000, expected.y - 2000)) expected = t
    }
    expect(nearestTown(1000, 2000)).toBe(expected)
  })

  it('开方次数不超过城镇数，且远点可以被轴早退跳过', () => {
    const spy = vi.spyOn(Math, 'hypot')
    nearestTown(0, 0)
    expect(spy.mock.calls.length).toBeLessThan(TOWNS.length)
  })

  it('非有限坐标返回 null', () => {
    expect(nearestTown(NaN, 0)).toBeNull()
  })
})
