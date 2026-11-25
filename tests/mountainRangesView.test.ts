import { describe, it, expect } from 'vitest'
import { ALL_PROVINCES, provinceAt } from '../shared/world/worldBounds'
import { mountainRangeOf } from '../shared/world/mountainRanges'
import {
  ALTITUDE_BAND_LABELS, altitudeText, passLabel, mountainLegendRows, mountainSummaryText,
} from '../shared/world/mountainRangesView'

describe('mountainRangesView 山脉呈现层', () => {
  it('海拔文案带高度与高度带，坏读数与未知域给空串', () => {
    const snow = mountainRangeOf('zhongzhou')!.snowLine
    expect(altitudeText('zhongzhou', 0)).toBe('0m · 山脚')
    expect(altitudeText('zhongzhou', snow)).toContain('雪线之上')
    expect(altitudeText('zhongzhou', 900)).toContain('山坡')
    expect(altitudeText('zhongzhou', NaN)).toBe('')
    expect(altitudeText('zhongzhou', Infinity)).toBe('')
    expect(altitudeText('nope', 100)).toBe('')
  })

  it('山口文案含域名与山口 id，未知山口不给半截文案', () => {
    const pass = mountainRangeOf('zhongzhou')!.passes[0]
    const text = passLabel('zhongzhou', pass.id)
    expect(text).toContain(mountainRangeOf('zhongzhou')!.name)
    expect(text).toContain(pass.id)
    expect(passLabel('zhongzhou', 'nope')).toBe('')
    expect(passLabel('nope', pass.id)).toBe('')
  })

  it('图例九域各一行，中心坐标落在正确的域且文案非空', () => {
    const rows = mountainLegendRows()
    expect(rows).toHaveLength(9)
    expect(rows.map((r) => r.id)).toEqual([...ALL_PROVINCES])
    for (const row of rows) {
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.label.length).toBeGreaterThan(0)
      expect(row.snowText).toMatch(/m$/)
      expect(provinceAt(row.center.x, row.center.y)).toBe(row.id)
      expect(row.passCount).toBe(2)
    }
    expect(mountainLegendRows()).toEqual(rows)
  })

  it('总览文案汇总山口数与雪线区间', () => {
    const text = mountainSummaryText()
    expect(text).toContain('九域山脉')
    expect(text).toContain('18 处山口')
    expect(text).toContain('2200')
    expect(text).toContain('2600')
  })

  it('高度带文案表只读，调用方改不动共享图例', () => {
    expect(Object.isFrozen(ALTITUDE_BAND_LABELS)).toBe(true)
    expect(() => { (ALTITUDE_BAND_LABELS as any).foot = '乱改' }).toThrow()
    expect(altitudeText('zhongzhou', 0)).toBe('0m · 山脚')
  })
})
