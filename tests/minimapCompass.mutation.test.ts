import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapCompass } from '../client/ui/minimapCompass'

// 变异硬化：方框坏坐标/坏宽度的退化值必须是 0（不是 1），宽度的正数判据与无穷大处理，
// 以及相加溢出时的兜底。
describe('minimapCompass 变异硬化', () => {
  it('方框坐标非有限时退化为 0 再定位「北」字', () => {
    expect(minimapCompass({ x: NaN, y: NaN, w: 100, h: 100 } as Rect, 0).n).toEqual({ x: 50, y: 10 })
  })

  it('方框宽度非有限时按 0 宽处理，「北」字落在 x=0', () => {
    expect(minimapCompass({ x: 0, y: 0, w: NaN, h: 10 } as Rect, 0).n.x).toBe(0)
  })

  it('方框宽度为无穷大时视为坏宽，不被当成巨大宽度', () => {
    expect(minimapCompass({ x: 30, y: 0, w: Infinity, h: 10 } as Rect, 0).n.x).toBe(30)
  })

  it('小于 1 像素的正宽度按真实值计', () => {
    expect(minimapCompass({ x: 0, y: 0, w: 0.5, h: 10 } as Rect, 0).n.x).toBeCloseTo(0.25, 9)
  })

  it('坐标相加溢出成无穷大时「北」字退化为 x=0', () => {
    expect(minimapCompass({ x: 1.7e308, y: 0, w: 1.7e308, h: 10 } as Rect, 0).n.x).toBe(0)
  })
})
