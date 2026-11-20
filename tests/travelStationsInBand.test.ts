import { describe, it, expect } from 'vitest'
import { stationsInBand } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'
import { ringAt } from '../shared/map'
import type { Terrain } from '../shared/map'

describe('按地带分组驿站 stationsInBand', () => {
  it('返回四带各自的驿站，合计 = 9 座', () => {
    const groups = stationsInBand()
    const bands: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']
    for (const b of bands) expect(Array.isArray(groups[b]), b).toBe(true)
    const all = bands.flatMap((b) => groups[b])
    expect(all).toHaveLength(WAYSTATIONS.length)
  })

  it('每座驿站被分到 ringAt 判定的那一带', () => {
    const groups = stationsInBand()
    for (const w of WAYSTATIONS) {
      expect(groups[ringAt(w.x, w.y)].map((s) => s.id), w.name).toContain(w.id)
    }
  })

  it('竹林带只有中心村驿一座', () => {
    expect(stationsInBand().bamboo.map((w) => w.id)).toEqual(['cun'])
  })

  it('返回的驿站对象与 WAYSTATIONS 同源（含 x/y/id）', () => {
    for (const list of Object.values(stationsInBand())) {
      for (const w of list) {
        const src = WAYSTATIONS.find((s) => s.id === w.id)!
        expect(w.x).toBe(src.x)
        expect(w.y).toBe(src.y)
      }
    }
  })

  it('确定性：两次调用逐字相等', () => {
    expect(stationsInBand()).toEqual(stationsInBand())
  })
})
