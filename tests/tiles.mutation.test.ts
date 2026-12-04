import { describe, expect, it } from 'vitest'
import { tileGrid, tileWanted } from '../client/render/tiles'

describe('tiles 变异硬化：边界归属与非法外扩', () => {
  it('块上限恰好为 1 是合法值，按 1px 切，不退化成整张图', () => {
    // 只有 max < 1 才是非法；max == 1 时 3×2 切出 6 块 1×1
    const tiles = tileGrid(3, 2, 1)
    expect(tiles).toHaveLength(6)
    expect(tiles.every((t) => t.w === 1 && t.h === 1)).toBe(true)
  })

  it('非有限外扩按 0 处理：Infinity 不会把远处的块也算进来', () => {
    const view = { x: 100, y: 100, right: 300, bottom: 300 }
    const far = { x: 1000, y: 1000, w: 10, h: 10 }
    expect(tileWanted(far, view, 0)).toBe(false)
    expect(tileWanted(far, view, Infinity)).toBe(false)
  })

  it('负外扩按 0 处理：不会把贴着视野的块缩掉', () => {
    const view = { x: 100, y: 100, right: 300, bottom: 300 }
    const inside = { x: 290, y: 100, w: 20, h: 20 }
    expect(tileWanted(inside, view, 0)).toBe(true)
    expect(tileWanted(inside, view, -100)).toBe(true)
  })

  it('与视野只是贴边（零外扩）的块不算相交，不烤', () => {
    const view = { x: 100, y: 100, right: 300, bottom: 300 }
    expect(tileWanted({ x: 50, y: 150, w: 50, h: 20 }, view, 0)).toBe(false) // 右缘贴左边
    expect(tileWanted({ x: 150, y: 50, w: 20, h: 50 }, view, 0)).toBe(false) // 下缘贴上边
    expect(tileWanted({ x: 150, y: 300, w: 20, h: 20 }, view, 0)).toBe(false) // 上缘贴下边
  })
})
