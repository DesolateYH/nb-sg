import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearestSpot } from '../client/ui/targetSpots'
import type { TargetSpot } from '../shared/domain/targetSpots'

/**
 * 性能：nearestSpot 每帧对每个目标点开方，只为与当前最优比大小。
 * 当前最优确定后，任一轴已经拉开到 bestD 之外的点不可能更近，直接跳过。
 */
afterEach(() => vi.restoreAllMocks())

function spot(x: number, y: number): TargetSpot {
  return { x, y, radius: 10 }
}

describe('nearestSpot 当前最优轴早退', () => {
  it('目标沿 x 拉得很开时只有第一个开方', () => {
    const spots = [spot(100, 0), spot(1000, 0), spot(2000, 0)]
    const spy = vi.spyOn(Math, 'hypot')
    const got = nearestSpot(spots, 0, 0)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(got).toBe(spots[0])
  })

  it('近处目标仍会被选中', () => {
    const spots = [spot(1000, 0), spot(5, 0), spot(2000, 0)]
    expect(nearestSpot(spots, 0, 0)).toBe(spots[1])
  })

  it('并列取先出现者，边界不变', () => {
    const a = spot(100, 0)
    const b = spot(100, 0)
    expect(nearestSpot([a, b], 0, 0)).toBe(a)
  })
})
