import { describe, it, expect } from 'vitest'
import { bearingFromVillage } from '../shared/domain/targetSpots'

describe('bearingFromVillage 非有限坐标', () => {
  it('NaN / Infinity 坐标不产生 undefined 方位与 NaN 距离', () => {
    expect(bearingFromVillage(NaN, 0)).toEqual({ dir: '', dist: 0 })
    expect(bearingFromVillage(0, Infinity)).toEqual({ dir: '', dist: 0 })
    expect(bearingFromVillage(NaN, NaN)).toEqual({ dir: '', dist: 0 })
  })
})
