import { describe, it, expect } from 'vitest'
import { regionPalette, atlasLegendRows } from '../shared/world/atlas'
import { REGIONS } from '../shared/world/regions'

describe('regionPalette 带色板', () => {
  it('四带各有颜色与图例文字', () => {
    for (const r of REGIONS) {
      const c = regionPalette(r.id)
      expect(typeof c.fill).toBe('number')
      expect(c.fill).toBeGreaterThanOrEqual(0)
      expect(c.fill).toBeLessThanOrEqual(0xffffff)
      expect(c.legend.length).toBeGreaterThan(0)
    }
  })

  it('未知 id / 原型键 / 非字符串回退到默认灰', () => {
    for (const bad of ['nope', 'toString', '', 3]) {
      const c = regionPalette(bad as never)
      expect(c.fill).toBe(0x888888)
      expect(c.legend).toBe('')
    }
  })
})

describe('atlasLegendRows 图例行', () => {
  const rows = atlasLegendRows()

  it('每行含带 id、颜色、地名、等级文案', () => {
    expect(rows).toHaveLength(REGIONS.length)
    for (const row of rows) {
      expect(REGIONS.some((r) => r.id === row.band)).toBe(true)
      expect(typeof row.fill).toBe('number')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.levelText).toContain('Lv.')
    }
  })

  it('确定性', () => {
    expect(atlasLegendRows()).toEqual(rows)
  })
})
