import { describe, expect, it } from 'vitest'
import { minimapViewRect } from '../client/ui/minimapViewBox'
import { MAP_H, MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

// 变异硬化：钉住 minimapViewRect 的比例轴、夹取边界与有限性守门。
// 非方形小地图（w≠h）才能区分 X/Y 轴比例；所有期望值按公式手算，不回读实现。
const ZERO = { x: 0, y: 0, w: 0, h: 0 }

describe('minimapViewRect — 变异硬化', () => {
  it('零宽小地图框直接返回零框，不沿用 x/y 偏移', () => {
    const r: Rect = { x: 5, y: 7, w: 0, h: 84 }
    expect(minimapViewRect(r, 0, 0, 100, 100)).toEqual(ZERO)
  })

  it('零宽视口返回零框，而不是零宽但带位置的框', () => {
    const r: Rect = { x: 5, y: 7, w: 168, h: 84 }
    expect(minimapViewRect(r, 0, 0, 0, 100)).toEqual(ZERO)
    expect(minimapViewRect(r, 0, 0, 100, 0)).toEqual(ZERO)
  })

  it('非方形小地图：X 轴按 w/MAP_W、Y 轴按 h/MAP_H 缩放', () => {
    const r: Rect = { x: 0, y: 0, w: 168, h: 84 }
    // 视口 4800×4800 从 (0,4800) 起：x 向 0..84，y 向 42..84
    const b = minimapViewRect(r, 0, 4800, 4800, 4800)
    expect(b.x).toBeCloseTo(0)
    expect(b.w).toBeCloseTo(84)
    expect(b.y).toBeCloseTo(42)
    expect(b.h).toBeCloseTo(42)
  })

  it('非方形小地图：视口在 X 方向偏移时按 w 缩放', () => {
    const r: Rect = { x: 0, y: 0, w: 168, h: 84 }
    const b = minimapViewRect(r, 4800, 0, 4800, 4800)
    expect(b.x).toBeCloseTo(84)
    expect(b.w).toBeCloseTo(84)
    expect(b.y).toBeCloseTo(0)
    expect(b.h).toBeCloseTo(42)
  })

  it('视口右缘越出全图时，左缘夹在小地图右边界，宽度不为负', () => {
    const r: Rect = { x: 5, y: 7, w: 168, h: 168 }
    const b = minimapViewRect(r, MAP_W + 500, 0, 200, 100)
    expect(b.w).toBe(0)
    expect(b.x).toBeCloseTo(5 + 168)
  })

  it('视口下缘越出全图时，上缘夹在小地图下边界（不是宽边），高度为零', () => {
    const r: Rect = { x: 5, y: 7, w: 168, h: 84 }
    const b = minimapViewRect(r, 0, MAP_H + 1000, 100, 500)
    expect(b.h).toBe(0)
    expect(b.y).toBeCloseTo(7 + 84)
  })

  it('镜头坐标或视口尺寸非有限时返回零框，不伪造位置', () => {
    const r: Rect = { x: 5, y: 7, w: 168, h: 84 }
    expect(minimapViewRect(r, NaN, 0, 100, 100)).toEqual(ZERO)
    expect(minimapViewRect(r, 0, Infinity, 100, 100)).toEqual(ZERO)
    expect(minimapViewRect(r, 0, 0, NaN, 100)).toEqual(ZERO)
    expect(minimapViewRect(r, 0, 0, 100, -Infinity)).toEqual(ZERO)
  })

  it('小地图框 w/h 任一为 NaN、Infinity 或 x/y 非有限，统一返回零框', () => {
    const bad: Rect[] = [
      { x: 0, y: 0, w: NaN, h: 84 },
      { x: 0, y: 0, w: 168, h: NaN },
      { x: NaN, y: 0, w: 168, h: 84 },
      { x: 0, y: Infinity, w: 168, h: 84 },
      { x: 0, y: 0, w: Infinity, h: 84 },
      { x: 0, y: 0, w: 168, h: -Infinity },
    ]
    for (const r of bad) {
      expect(minimapViewRect(r, 0, 0, 100, 100)).toEqual(ZERO)
    }
  })
})
