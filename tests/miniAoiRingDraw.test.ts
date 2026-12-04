import { describe, it, expect, vi } from 'vitest'
import { drawMinimapRing } from '../client/render/minimapOverlay'

function fakeGraphics() {
  return { lineStyle: vi.fn(), strokeCircle: vi.fn() }
}

describe('小地图可见范围圈的绘制', () => {
  it('半径大于 0 时按圆心与半径画一圈线', () => {
    const g = fakeGraphics()
    drawMinimapRing(g as never, { cx: 30, cy: 40, r: 26 })
    expect(g.lineStyle).toHaveBeenCalledTimes(1)
    expect(g.strokeCircle).toHaveBeenCalledWith(30, 40, 26)
  })

  it('半径为 0（不画）时什么都不画', () => {
    const g = fakeGraphics()
    drawMinimapRing(g as never, { cx: 0, cy: 0, r: 0 })
    expect(g.lineStyle).not.toHaveBeenCalled()
    expect(g.strokeCircle).not.toHaveBeenCalled()
  })
})
