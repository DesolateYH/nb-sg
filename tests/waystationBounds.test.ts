import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { WAYSTATIONS } from '../shared/waystation'

describe('waystationBounds', () => {
  it('共 9 座驿站', () => {
    expect(WAYSTATIONS.length).toBe(9)
  })
  it('所有驿站都在图内', () => {
    for (const w of WAYSTATIONS) {
      expect(w.x).toBeGreaterThanOrEqual(0)
      expect(w.x).toBeLessThanOrEqual(MAP_W)
      expect(w.y).toBeGreaterThanOrEqual(0)
      expect(w.y).toBeLessThanOrEqual(MAP_H)
    }
  })
  it('费用只取 0 / 30 / 60', () => {
    const fees = new Set(WAYSTATIONS.map((w) => w.fee))
    expect(fees).toEqual(new Set([0, 30, 60]))
  })
})
