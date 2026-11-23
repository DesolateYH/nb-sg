import { describe, it, expect } from 'vitest'
import { travelLegend } from '../client/ui/travelGuide'

describe('交通层图例 travelLegend', () => {
  it('返回若干图例项，每项有颜色与文字', () => {
    const items = travelLegend()
    expect(items.length).toBeGreaterThan(0)
    for (const it of items) {
      expect(typeof it.text).toBe('string')
      expect(it.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(it.color)).toBe(true)
      expect(it.color).toBeGreaterThanOrEqual(0)
      expect(it.color).toBeLessThanOrEqual(0xffffff)
    }
  })

  it('覆盖关键交通元素：已踏勘驿站 / 未踏勘 / 商队 / 连线', () => {
    const texts = travelLegend().map((it) => it.text).join('|')
    expect(texts).toContain('驿站')
    expect(texts).toContain('商队')
    expect(texts).toContain('传送')
  })

  it('确定性：两次调用逐字相等', () => {
    expect(travelLegend()).toEqual(travelLegend())
  })
})
