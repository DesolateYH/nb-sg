import { describe, it, expect } from 'vitest'
import { miniNorthMark } from '../client/ui/minimapOverlay'

const RECT = { x: 800, y: 12, w: 168, h: 168 }

describe('小地图「北」字的位置', () => {
  it('落在小地图上缘正中，与 minimapCompass 的 n 一致', () => {
    const n = miniNorthMark(RECT)
    expect(n).not.toBeNull()
    expect(n!.x).toBeCloseTo(RECT.x + RECT.w / 2, 9)
    expect(n!.y).toBeCloseTo(RECT.y + 10, 9)
  })

  it('坏方框返回 null，不把 NaN 喂给文字对象', () => {
    expect(miniNorthMark({ x: 0, y: 0, w: 0, h: 168 })).toBeNull()
    expect(miniNorthMark({ x: NaN, y: 0, w: 168, h: 168 })).toBeNull()
    expect(miniNorthMark(undefined as never)).toBeNull()
  })
})
