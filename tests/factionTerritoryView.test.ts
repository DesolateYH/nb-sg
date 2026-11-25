import { describe, it, expect } from 'vitest'
import {
  factionBannerText, factionColorOf, factionLegendRows, factionHoldHeadline, factionDisputeText,
} from '../shared/world/factionTerritoryView'
import { ALL_PROVINCES } from '../shared/world/worldBounds'
import { territoryDisputes } from '../shared/world/factionTerritory'

describe('factionTerritoryView 势力呈现层', () => {
  it('势力旗色与旗号文案可读，未知 id 与坏 tick 不产出垃圾', () => {
    expect(factionColorOf('zhongzhou')).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', '', null]) {
      expect(factionColorOf(bad as any)).toBe(0)
      expect(factionBannerText(bad as any, 946)).toBe('')
    }
    const text = factionBannerText('zhongzhou', 946)
    expect(text).toContain('据守')
    expect(text).not.toContain('NaN')
    expect(factionBannerText('zhongzhou', NaN)).toBe('')
    expect(factionBannerText('zhongzhou', 946)).toBe(text)
  })

  it('九域图例行逐域对齐，色号/旗号/争端数都现算', () => {
    const rows = factionLegendRows(946)
    expect(rows).toHaveLength(9)
    expect(rows.map((r) => r.id)).toEqual([...ALL_PROVINCES])
    for (const r of rows) {
      expect(r.name.length).toBeGreaterThan(0)
      expect(r.banner.length).toBeGreaterThan(0)
      expect(r.color).toBeGreaterThan(0)
      expect(Number.isInteger(r.disputes) && r.disputes >= 0).toBe(true)
      expect(r.banner).not.toContain('NaN')
    }
    expect(factionLegendRows(946)).toEqual(rows)
    expect(factionLegendRows(NaN)).toEqual([])
  })

  it('归属标题复述普查行，坏 tick 给空串', () => {
    const text = factionHoldHeadline(946)
    expect(text).toContain('九域归属')
    expect(text).not.toContain('NaN')
    expect(factionHoldHeadline(946)).toBe(text)
    for (const bad of [-1, NaN, Infinity]) expect(factionHoldHeadline(bad)).toBe('')
  })

  it('争端文案可读、坏条目不泄漏', () => {
    const row = territoryDisputes(946)[0]
    const text = factionDisputeText(row)
    expect(text).toContain('张力')
    expect(factionDisputeText(row)).toBe(text)
    for (const bad of [null, undefined, {}, { ...row, tension: NaN }]) {
      expect(factionDisputeText(bad as any)).toBe('')
    }
  })
})
