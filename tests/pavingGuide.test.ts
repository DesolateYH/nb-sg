import { describe, it, expect } from 'vitest'
import {
  pavingRadiusText, pavingOutlineStats, pavingStoneText, pavingLegendText,
} from '../client/ui/pavingGuide'
import { pavingStones, type PavingStone } from '../client/render/pavingScatter'
import { mulberry32 } from './helpers/rng'

describe('pavingGuide 石铺读数与文案', () => {
  it('半径文案四舍五入，坏角度不产出 NaN 文案', () => {
    expect(pavingRadiusText(0)).toMatch(/^\d+px$/)
    expect(pavingRadiusText(0)).toBe(`${Math.round(208 + Math.sin(1.4) * 26 + Math.sin(-0.5) * 14)}px`)
    for (const bad of [NaN, Infinity, -Infinity, 'x' as any]) expect(pavingRadiusText(bad)).toBe('')
  })

  it('轮廓统计从轮廓现算，坏输入全给零而不是 NaN', () => {
    const s = pavingOutlineStats(40, 4800, 4800)
    expect(s.count).toBe(40)
    expect(s.minRadius).toBeGreaterThan(160)
    expect(s.maxRadius).toBeLessThan(260)
    expect(s.minRadius).toBeLessThanOrEqual(s.maxRadius)
    expect(Number.isFinite(s.spanX) && Number.isFinite(s.spanY)).toBe(true)
    expect(pavingOutlineStats(40, 4800, 4800)).toEqual(s)
    for (const bad of [0, 2, NaN, Infinity, 361]) {
      expect(pavingOutlineStats(bad, 4800, 4800)).toEqual({
        count: 0, minRadius: 0, maxRadius: 0, spanX: 0, spanY: 0,
      })
    }
    expect(pavingOutlineStats(40, NaN, 4800).count).toBe(0)
  })

  it('石缝文案可读、坏条目给空串', () => {
    const stone: PavingStone = { x: 100.4, y: 200.6, w: 12.7, alpha: 0.4 }
    expect(pavingStoneText(stone)).toContain('100')
    expect(pavingStoneText(stone)).toContain('13px')
    for (const bad of [null, undefined, {}, { x: NaN, y: 0, w: 1, alpha: 0.4 }]) {
      expect(pavingStoneText(bad as any)).toBe('')
    }
  })

  it('总览文案从撒点数据现算，确定且不泄漏 NaN', () => {
    const rng = mulberry32(11).next
    const stones = pavingStones(20, rng, 4800, 4800)
    const text = pavingLegendText(stones)
    expect(text).toContain('20')
    expect(text).toContain('石缝')
    expect(text).not.toContain('NaN')
    expect(pavingLegendText(stones)).toBe(text)
    expect(pavingLegendText(null as any)).toBe('')
    expect(pavingLegendText([])).toBe('')
  })
})
