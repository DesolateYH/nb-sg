import { describe, expect, it } from 'vitest'
import { fpsLabel } from '../client/ui/fpsLabel'

describe('fpsLabel — 左上角帧率小字', () => {
  it('取整后显示，四舍五入到整数', () => {
    expect(fpsLabel(60)).toBe('FPS 60')
    expect(fpsLabel(60.4)).toBe('FPS 60')
    expect(fpsLabel(59.6)).toBe('FPS 60')
    expect(fpsLabel(0)).toBe('FPS 0')
  })

  it('非有限或负数读数显示占位，不把 NaN 画上屏', () => {
    expect(fpsLabel(Number.NaN)).toBe('FPS --')
    expect(fpsLabel(Number.POSITIVE_INFINITY)).toBe('FPS --')
    expect(fpsLabel(-1)).toBe('FPS --')
    expect(fpsLabel(undefined as unknown as number)).toBe('FPS --')
  })
})
