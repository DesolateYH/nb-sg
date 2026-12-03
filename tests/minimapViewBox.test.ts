import { describe, expect, it } from 'vitest'
import { minimapViewRect } from '../client/ui/minimapViewBox'
import { MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapViewRect — 小地图上「当前画面」的框', () => {
  it('把视口的世界矩形按小地图比例画进小地图框', () => {
    // 视口左上角在全图 (4800, 4800)，宽 1280 高 720
    const r = minimapViewRect(RECT, 4800, 4800, 1280, 720)
    const s = RECT.w / MAP_W
    expect(r.x).toBeCloseTo(RECT.x + 4800 * s)
    expect(r.y).toBeCloseTo(RECT.y + 4800 * s)
    expect(r.w).toBeCloseTo(1280 * s)
    expect(r.h).toBeCloseTo(720 * s)
  })

  it('视口越出全图的部分被裁在小地图框内', () => {
    const r = minimapViewRect(RECT, -500, MAP_W - 100, 1280, 720)
    expect(r.x).toBeGreaterThanOrEqual(RECT.x)
    expect(r.y + r.h).toBeLessThanOrEqual(RECT.y + RECT.h + 1e-9)
    expect(r.x + r.w).toBeLessThanOrEqual(RECT.x + RECT.w + 1e-9)
  })

  it('坏输入返回零尺寸框，不伪造位置', () => {
    expect(minimapViewRect(RECT, NaN, 0, 1280, 720)).toEqual({ x: 0, y: 0, w: 0, h: 0 })
    expect(minimapViewRect(RECT, 0, 0, -1, 720)).toEqual({ x: 0, y: 0, w: 0, h: 0 })
  })
})
