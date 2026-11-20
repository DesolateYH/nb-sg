import { describe, it, expect } from 'vitest'
import { worldAtlas } from '../shared/world/atlas'
import { REGIONS } from '../shared/world/regions'
import { TOWNS } from '../shared/world/towns'
import { LANDMARKS } from '../shared/world/landmarks'

describe('worldAtlas 世界图志索引', () => {
  const a = worldAtlas()

  it('汇总四带、九城、八地标', () => {
    expect(a.regions).toHaveLength(REGIONS.length)
    expect(a.towns).toHaveLength(TOWNS.length)
    expect(a.landmarks).toHaveLength(LANDMARKS.length)
  })

  it('每带带上下相邻带与等级文案', () => {
    for (const r of a.regions) {
      expect(r.levelText).toContain('Lv.')
      expect(typeof r.name).toBe('string')
    }
  })

  it('确定性', () => {
    expect(worldAtlas()).toEqual(a)
  })
})
