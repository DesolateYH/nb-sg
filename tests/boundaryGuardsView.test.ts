import { describe, it, expect } from 'vitest'
import {
  edgeCategoryText, guardedPointText, guardedAnchorRows, boundaryGuardHeadline,
} from '../shared/world/boundaryGuardsView'
import { worldLandmarks } from '../shared/world/worldBounds'
import { boundaryGuardSummary } from '../shared/world/boundaryGuardsIntegration'

describe('boundaryGuardsView 全域守门呈现层', () => {
  it('四态文案可读，未知分类与原型键不泄漏', () => {
    expect(edgeCategoryText('inside')).toContain('界内')
    expect(edgeCategoryText('edge')).toContain('边缘')
    expect(edgeCategoryText('outside')).toContain('界外')
    expect(edgeCategoryText('invalid')).toContain('无效')
    for (const bad of ['nope', 'toString', '', null]) expect(edgeCategoryText(bad as any)).toBe('')
  })

  it('坐标文案四舍五入并带分类，坏坐标不产出 NaN', () => {
    const text = guardedPointText(4800.6, 4800.4)
    expect(text).toContain('4801')
    expect(text).toContain('界内')
    expect(text).not.toContain('NaN')
    expect(guardedPointText(4800, 4800)).toBe(guardedPointText(4800, 4800))
    for (const bad of [NaN, Infinity, -1, 1e308]) expect(guardedPointText(bad, 0)).toBe('')
    expect(guardedPointText(0, 0)).toContain('边缘')
  })

  it('锚点图例行逐条对齐地标，坏种类给空', () => {
    for (const kind of ['landmark', 'waystation', 'pass'] as const) {
      const rows = guardedAnchorRows(kind)
      expect(rows.length).toBeGreaterThan(0)
      expect(rows[0].id.length).toBeGreaterThan(0)
      expect(rows[0].text.length).toBeGreaterThan(0)
      expect(rows[0].text).not.toContain('NaN')
      expect(guardedAnchorRows(kind)).toEqual(rows)
    }
    expect(guardedAnchorRows('landmark')).toHaveLength(worldLandmarks().length)
    expect(guardedAnchorRows('nope' as any)).toEqual([])
  })

  it('守门总览标题复述汇总行，坏 tick 给空串', () => {
    const text = boundaryGuardHeadline(946)
    expect(text).toBe(boundaryGuardSummary(946)!.text)
    expect(text).toContain('全域守门')
    expect(boundaryGuardHeadline(946)).toBe(text)
    for (const bad of [-1, NaN, Infinity]) expect(boundaryGuardHeadline(bad)).toBe('')
  })
})
