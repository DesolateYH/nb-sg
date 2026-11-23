import { describe, it, expect } from 'vitest'
import { regionLabel } from '../shared/world/regions'
import { placeNameOf } from '../shared/world/lore'
import { REGIONS } from '../shared/world/regions'

describe('regionLabel 分区显示标签', () => {
  it('四带都有标签，含地名与等级', () => {
    for (const r of REGIONS) {
      const label = regionLabel(r.id)
      expect(label).toContain(placeNameOf(r.id))
      expect(label).toContain('Lv.')
    }
  })

  it('标签互不相同', () => {
    const labels = REGIONS.map((r) => regionLabel(r.id))
    expect(new Set(labels).size).toBe(4)
  })

  it('未知 id / 原型键 / 非字符串返回空串', () => {
    expect(regionLabel('nope')).toBe('')
    expect(regionLabel('toString')).toBe('')
    expect(regionLabel('')).toBe('')
    expect(regionLabel(3 as never)).toBe('')
  })
})
