import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapGridLines } from '../client/ui/minimapGrid'

// 变异硬化：小地图框宽高的正数判据（0 是坏框，0.5 是合法的小框）。
describe('minimapGrid 变异硬化', () => {
  it('宽与高为小于 1 像素的正数时仍画出完整格线', () => {
    const g = minimapGridLines({ x: 0, y: 0, w: 0.5, h: 0.5 } as Rect)
    expect(g.xs).toHaveLength(7)
    expect(g.ys).toHaveLength(7)
  })

  it('高为 0 是坏框，不画格线', () => {
    expect(minimapGridLines({ x: 0, y: 0, w: 100, h: 0 } as Rect)).toEqual({ xs: [], ys: [] })
  })
})
