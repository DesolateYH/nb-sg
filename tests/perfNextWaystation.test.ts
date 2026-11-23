import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearestUnvisitedWaystation, WAYSTATIONS } from '../shared/waystation'

afterEach(() => vi.restoreAllMocks())

describe('nearestUnvisitedWaystation 当前最优轴早退', () => {
  it('选出的驿站与逐点开方的结果一致', () => {
    let expected = WAYSTATIONS[0]!
    for (const w of WAYSTATIONS) {
      if (Math.hypot(1000 - w.x, 2000 - w.y) < Math.hypot(1000 - expected.x, 2000 - expected.y)) expected = w
    }
    expect(nearestUnvisitedWaystation(1000, 2000, [])).toBe(expected)
  })

  it('开方次数不超过驿站数，远处可被轴早退跳过', () => {
    const spy = vi.spyOn(Math, 'hypot')
    nearestUnvisitedWaystation(0, 0, [])
    expect(spy.mock.calls.length).toBeLessThan(WAYSTATIONS.length)
  })

  it('踏勘过的驿站不参与最近挑选', () => {
    const first = WAYSTATIONS[0]!
    expect(nearestUnvisitedWaystation(first.x, first.y, [first.id])?.id).not.toBe(first.id)
  })
})
