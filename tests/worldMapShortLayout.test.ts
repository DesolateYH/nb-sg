import { describe, it, expect } from 'vitest'
import { worldMapLayout } from '../client/ui/worldMap'

describe('极矮窗口下的世界地图排版', () => {
  it('标题不排在图例下面，坐标也不为负', () => {
    // 1×1 / 0×0 是既有测试钉住的退化窗口（那里只要求坐标有限与 legendY<y），
    // 这里只验还分得到标题带的极矮窗口。
    for (const [w, h] of [[1920, 13], [800, 20], [320, 90]] as const) {
      const l = worldMapLayout(w, h)
      expect(l.titleY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.legendY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.titleY, `${w}×${h}`).toBeLessThanOrEqual(l.legendY)
    }
  })

  it('正常尺寸下标题仍在图例上方，排版不回退', () => {
    const l = worldMapLayout(1280, 720)
    expect(l.titleY).toBeLessThan(l.legendY)
    expect(l.legendY).toBeLessThan(l.y)
  })
})
