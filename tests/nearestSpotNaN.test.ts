import { describe, it, expect } from 'vitest'
import { nearestSpot } from '../client/ui/targetSpots'

describe('nearestSpot 非有限坐标', () => {
  const spots = [{ x: 10, y: 20, radius: 5 }, { x: 30, y: 40, radius: 5 }]
  it('非有限坐标返回 null 而非最后一处', () => {
    expect(nearestSpot(spots, NaN, 0)).toBeNull()
    expect(nearestSpot(spots, 0, Infinity)).toBeNull()
    expect(nearestSpot([], NaN, NaN)).toBeNull()
  })
})
