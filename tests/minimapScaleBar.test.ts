import { describe, expect, it } from 'vitest'
import { minimapScaleBar } from '../client/ui/minimapScaleBar'
import { MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapScaleBar — 小地图比例尺', () => {
  it('比例尺条长度按小地图边长与世界宽度换算', () => {
    const b = minimapScaleBar(RECT, 1000)
    // 1000 世界单位在 168px 的图上 = 1000/9600*168 ≈ 17.5px
    expect(b.px).toBeCloseTo((1000 / MAP_W) * RECT.w)
    expect(b.label).toBe('1000 步')
  })

  it('条压在方框下缘，位置有限', () => {
    const b = minimapScaleBar(RECT, 1000)
    expect(b.x).toBeCloseTo(RECT.x)
    expect(b.y).toBeGreaterThanOrEqual(RECT.y + RECT.h)
    expect(Number.isFinite(b.y)).toBe(true)
  })

  it('坏方框 / 坏距离返回安全默认', () => {
    const bad = minimapScaleBar({ x: NaN, y: 0, w: 10, h: 10 }, 1000)
    expect(Number.isFinite(bad.px) && Number.isFinite(bad.x)).toBe(true)
    expect(minimapScaleBar(RECT, -1)).toEqual({ x: 0, y: 0, px: 0, label: '' })
    // 高度坏掉时 y = rect.y + rect.h + 8 会变成 NaN/Infinity，必须退回安全默认
    expect(minimapScaleBar({ x: 0, y: 0, w: 168, h: NaN }, 1000))
      .toEqual({ x: 0, y: 0, px: 0, label: '' })
    expect(minimapScaleBar({ x: 0, y: 0, w: 168, h: Infinity }, 1000))
      .toEqual({ x: 0, y: 0, px: 0, label: '' })
  })
})
