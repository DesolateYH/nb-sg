import { describe, it, expect, vi } from 'vitest'
import { miniViewFrame } from '../client/ui/minimapOverlay'
import { drawMinimapView } from '../client/render/minimapOverlay'
import { MAP_W } from '../shared/constants'

const RECT = { x: 800, y: 12, w: 168, h: 168 }

describe('小地图「当前画面」框的组装', () => {
  it('镜头正好是全图左上角半幅时，框占小地图的左上半', () => {
    const f = miniViewFrame(RECT, { x: 0, y: 0, w: MAP_W / 2, h: MAP_W / 2 })
    expect(f).not.toBeNull()
    expect(f!.x).toBeCloseTo(RECT.x, 9)
    expect(f!.y).toBeCloseTo(RECT.y, 9)
    expect(f!.w).toBeCloseTo(RECT.w / 2, 9)
    expect(f!.h).toBeCloseTo(RECT.h / 2, 9)
  })

  it('镜头越出全图左边时，框只画图内那一段', () => {
    const f = miniViewFrame(RECT, { x: -4800, y: 0, w: 9600, h: 9600 })
    expect(f).not.toBeNull()
    expect(f!.x).toBeCloseTo(RECT.x, 9)
    expect(f!.w).toBeCloseTo(RECT.w / 2, 9)
  })

  it('镜头完全在图外或坏输入时返回 null（不画）', () => {
    expect(miniViewFrame(RECT, { x: MAP_W + 10, y: 0, w: 800, h: 800 })).toBeNull()
    expect(miniViewFrame(RECT, { x: NaN, y: 0, w: 800, h: 800 })).toBeNull()
    expect(miniViewFrame(RECT, undefined)).toBeNull()
  })
})

describe('小地图「当前画面」框的绘制', () => {
  it('有框时描边一次', () => {
    const g = { lineStyle: vi.fn(), strokeRect: vi.fn() }
    drawMinimapView(g as never, { x: 1, y: 2, w: 3, h: 4 })
    expect(g.lineStyle).toHaveBeenCalledTimes(1)
    expect(g.strokeRect).toHaveBeenCalledWith(1, 2, 3, 4)
  })

  it('无框（null）时什么都不画', () => {
    const g = { lineStyle: vi.fn(), strokeRect: vi.fn() }
    drawMinimapView(g as never, null)
    expect(g.lineStyle).not.toHaveBeenCalled()
    expect(g.strokeRect).not.toHaveBeenCalled()
  })
})
