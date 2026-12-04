import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapZoneLabels } from '../client/ui/minimapZoneLabels'

// 变异硬化：小地图框的正宽高判据（0 为坏框，0.5 像素的小框是合法框）。
describe('minimapZoneLabels 变异硬化', () => {
  it('小于 1 像素的正方框仍画出四个带字标，位置在框内', () => {
    const tags = minimapZoneLabels({ x: 0, y: 0, w: 0.5, h: 0.5 } as Rect)
    expect(tags).toHaveLength(4)
    for (const t of tags) {
      expect(t.x).toBeGreaterThanOrEqual(0)
      expect(t.x).toBeLessThanOrEqual(0.5)
      expect(t.y).toBeGreaterThanOrEqual(0)
      expect(t.y).toBeLessThanOrEqual(0.5)
    }
  })

  it('框高为 0 是坏框，不画带字标', () => {
    expect(minimapZoneLabels({ x: 0, y: 0, w: 100, h: 0 } as Rect)).toEqual([])
  })
})
