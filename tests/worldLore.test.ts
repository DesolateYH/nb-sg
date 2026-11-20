import { describe, it, expect } from 'vitest'
import { placeNameOf, regionFlavor } from '../shared/world/lore'
import { REGIONS } from '../shared/world/regions'

describe('placeNameOf 分区地名', () => {
  it('四带都有地名，且带名不重复', () => {
    const names = REGIONS.map((r) => placeNameOf(r.id))
    for (const n of names) expect(typeof n).toBe('string')
    expect(new Set(names).size).toBe(4)
  })

  it('地名与带名不同（不是简单复读 id）', () => {
    expect(placeNameOf('bamboo')).not.toBe('bamboo')
    expect(placeNameOf('scree')).not.toBe('scree')
  })

  it('未知 id / 原型键 / 非字符串返回空串', () => {
    expect(placeNameOf('nope')).toBe('')
    expect(placeNameOf('toString')).toBe('')
    expect(placeNameOf('')).toBe('')
    expect(placeNameOf(1 as never)).toBe('')
  })
})

describe('regionFlavor 分区风物文案', () => {
  it('四带都有非空文案，且带名出现在文案中', () => {
    for (const r of REGIONS) {
      const f = regionFlavor(r.id)
      expect(typeof f).toBe('string')
      expect(f.length).toBeGreaterThan(0)
      expect(f).toContain(placeNameOf(r.id))
    }
  })

  it('未知 id 返回空串', () => {
    expect(regionFlavor('nope')).toBe('')
    expect(regionFlavor('toString')).toBe('')
  })
})
