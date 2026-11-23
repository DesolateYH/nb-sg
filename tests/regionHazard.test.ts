import { describe, it, expect } from 'vitest'
import { hazardAt, hazardsIn, HAZARD_TERRAINS } from '../shared/world/regionHazard'

describe('regionHazard — 纯文字地形小警示', () => {
  it('四带各有两条险境文案', () => {
    expect(HAZARD_TERRAINS.slice().sort()).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
    for (const t of HAZARD_TERRAINS) {
      const rows = hazardsIn(t)
      expect(rows.length).toBe(2)
      expect(rows.every((r) => r.text.length > 0)).toBe(true)
    }
  })

  it('同带不同坐标可抽到两条不同险境，结果确定可复现', () => {
    const names = new Set<string>()
    for (let x = 100; x < 9600; x += 700) {
      for (let y = 100; y < 9600; y += 700) {
        const h = hazardAt('bamboo', x, y)
        if (h) names.add(h.name)
      }
      if (names.size >= 2) break
    }
    expect(names.size).toBe(2)
    expect(hazardAt('bamboo', 100, 100)).toEqual(hazardAt('bamboo', 100, 100))
  })

  it('未知带 / 非有限坐标 / 原型键返回 null', () => {
    expect(hazardAt('nope', 1, 1)).toBeNull()
    expect(hazardAt('toString', 1, 1)).toBeNull()
    expect(hazardAt('bamboo', NaN, 1)).toBeNull()
    expect(hazardAt('bamboo', Infinity, 1)).toBeNull()
    expect(hazardAt('bamboo', -1, 0)?.name.length).toBeGreaterThan(0)
    expect(hazardAt('bamboo', 0, -91)?.name.length).toBeGreaterThan(0)
    expect(hazardsIn('nope')).toEqual([])
  })
})
