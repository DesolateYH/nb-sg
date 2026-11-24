import { describe, it, expect } from 'vitest'
import {
  provinceDisplayName, provinceLabel, formatWorldCoord,
  compassBearing, worldLegendRows, worldSummaryText,
} from '../shared/world/worldBoundsView'

describe('worldBoundsView 九域文案', () => {
  it('域名与一句话定位都来自表，未知 id / 原型键返回空串', () => {
    expect(provinceDisplayName('zhongzhou')).toBe('中州')
    expect(provinceDisplayName('beimo')).toBe('北漠')
    expect(provinceDisplayName('__proto__')).toBe('')
    expect(provinceDisplayName('')).toBe('')
    expect(provinceLabel('zhongzhou')).toBe('中州 · 九域中枢')
    expect(provinceLabel('donghai')).toBe('东海 · 万顷碧波')
    expect(provinceLabel('nope')).toBe('')
  })

  it('坐标串给出域、地带与局部坐标；坏读数不给假文案', () => {
    expect(formatWorldCoord(14400, 14400)).toBe('中州·竹林 (4800,4800)')
    expect(formatWorldCoord(0, 0)).toBe('北漠·乱石岗 (0,0)')
    expect(formatWorldCoord(9601, 100)).toBe('天穹·乱石岗 (1,100)')
    expect(formatWorldCoord(NaN, 0)).toBe('')
    expect(formatWorldCoord(1e308, 0)).toBe('')
  })

  it('方位按屏幕坐标（y 向下为南）取八向', () => {
    expect(compassBearing(14400, 14400, 14400, 14400)).toBe('')
    expect(compassBearing(14400, 14400, 15000, 14400)).toBe('东')
    expect(compassBearing(14400, 14400, 14400, 15000)).toBe('南')
    expect(compassBearing(14400, 14400, 13800, 13800)).toBe('西北')
    expect(compassBearing(14400, 14400, 15000, 15000)).toBe('东南')
    expect(compassBearing(NaN, 0, 1, 1)).toBe('')
  })

  it('图例行覆盖九域且中心坐标正确', () => {
    const rows = worldLegendRows()
    expect(rows).toHaveLength(9)
    expect(rows[4]).toEqual({
      id: 'zhongzhou',
      name: '中州',
      label: '中州 · 九域中枢',
      center: { x: 14400, y: 14400 },
    })
    expect(rows[0].id).toBe('beimo')
    expect(rows[8].id).toBe('nanjiang')
  })

  it('总览文案由常量派生', () => {
    expect(worldSummaryText()).toBe('九域图志 · 9 域 · 28800×28800 · 中州居中')
  })
})
