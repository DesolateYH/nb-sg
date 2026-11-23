import { describe, it, expect } from 'vitest'
import { colorReason, allColorLore } from '../shared/world/colorLore'
import { regionPalette } from '../shared/world/atlas'
import { REGIONS } from '../shared/world/regions'

describe('colorLore — 地面颜色的叙事解释', () => {
  it('四带各有颜色与成因，颜色取自色板', () => {
    for (const r of REGIONS) {
      const c = colorReason(r.id)
      expect(c).not.toBeNull()
      expect(c!.color).toBe(regionPalette(r.id).fill)
      expect(c!.reason.length).toBeGreaterThan(0)
    }
  })

  it('四条成因文案互不相同', () => {
    const all = allColorLore()
    expect(all.length).toBe(4)
    expect(new Set(all.map((c) => c.reason)).size).toBe(4)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(colorReason('nope')).toBeNull()
    expect(colorReason('toString')).toBeNull()
    expect(colorReason(1)).toBeNull()
  })
})
