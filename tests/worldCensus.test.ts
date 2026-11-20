import { describe, it, expect } from 'vitest'
import { mapCensus } from '../shared/world/census'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'
import { LANDMARKS } from '../shared/world/landmarks'
import { REGIONS } from '../shared/world/regions'

describe('mapCensus 图志统计', () => {
  const c = mapCensus()

  it('总数与既有静态表一致', () => {
    expect(c.mobs).toBe(MOB_SPAWNS.length)
    expect(c.gather).toBe(GATHER_NODES.length)
    expect(c.waystations).toBe(WAYSTATIONS.length)
    expect(c.landmarks).toBe(LANDMARKS.length)
  })

  it('按带明细：每带怪/采集/地标计数，四带合计等于总数', () => {
    expect(c.bands).toHaveLength(REGIONS.length)
    const sum = (k: 'mobs' | 'gather' | 'landmarks') =>
      c.bands.reduce((n, b) => n + b[k], 0)
    expect(sum('mobs')).toBe(c.mobs)
    expect(sum('gather')).toBe(c.gather)
    expect(sum('landmarks')).toBe(c.landmarks)
  })

  it('每座驿站 / 地标都恰好归到一带（无漏、无重）', () => {
    const stationsInBands = c.bands.reduce((n, b) => n + b.waystations, 0)
    expect(stationsInBands).toBe(WAYSTATIONS.length)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(mapCensus()).toEqual(c)
  })
})
