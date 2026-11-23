import { describe, expect, it } from 'vitest'
import { minimapCompass } from '../client/ui/minimapCompass'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapCompass — 小地图北向标记', () => {
  it('北字在小地图上缘居中，朝向须按角度给出', () => {
    const c = minimapCompass(RECT, 0)
    expect(c.n.x).toBeCloseTo(RECT.x + RECT.w / 2)
    expect(c.n.y).toBeCloseTo(RECT.y + 10)
    expect(c.ray.dx).toBeCloseTo(10) // 面向东（角度 0）
    expect(c.ray.dy).toBeCloseTo(0)
  })

  it('朝向角度决定须的方向（北为 −y）', () => {
    const c = minimapCompass(RECT, -Math.PI / 2)
    expect(c.ray.dx).toBeCloseTo(0)
    expect(c.ray.dy).toBeCloseTo(-10)
  })

  it('坏方框 / 坏角度返回安全默认，不画 NaN', () => {
    const c = minimapCompass({ x: NaN, y: 0, w: 10, h: 10 }, 0)
    expect(Number.isFinite(c.n.x) && Number.isFinite(c.n.y)).toBe(true)
    expect(Number.isFinite(c.ray.dx) && Number.isFinite(c.ray.dy)).toBe(true)
    const c2 = minimapCompass(RECT, NaN)
    expect(c2.ray).toEqual({ dx: 0, dy: 0 })
  })

  it('有限但极大的方框相加溢出时，北字坐标仍有限', () => {
    // x + w/2 溢出成 Infinity 时也要退回有限默认，不喂给 Graphics
    const c = minimapCompass({ x: 1.7e308, y: 0, w: 1e308, h: 10 }, 0)
    expect(Number.isFinite(c.n.x)).toBe(true)
    expect(Number.isFinite(c.n.y)).toBe(true)
  })
})
