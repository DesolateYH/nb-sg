import { describe, expect, it } from 'vitest'
import { minimapCompass } from '../client/ui/minimapCompass'
import type { Rect } from '../client/ui/hudLayout'

// 变异硬化：钉住北字的宽度守门、居中、须长与朝向符号。
const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapCompass — 变异硬化', () => {
  it('负宽度按零宽处理：北字落在方框左缘 x，不向左偏移', () => {
    const c = minimapCompass({ x: 100, y: 20, w: -168, h: 168 }, 0)
    expect(c.n.x).toBe(100)
    expect(c.n.y).toBe(30)
  })

  it('北字 y 精确落在方框上缘下 10px', () => {
    const c = minimapCompass(RECT, 0)
    expect(c.n.y).toBe(RECT.y + 10)
  })

  it('朝向须长度精确为 10，与角度无关', () => {
    for (const a of [0, 0.7, Math.PI / 3, -2.1]) {
      const c = minimapCompass(RECT, a)
      expect(Math.hypot(c.ray.dx, c.ray.dy)).toBeCloseTo(10)
    }
  })

  it('朝向须的 x 随 cos、y 随 sin（东南方向 dx>0、dy>0）', () => {
    const c = minimapCompass(RECT, Math.PI / 4)
    expect(c.ray.dx).toBeGreaterThan(0)
    expect(c.ray.dy).toBeGreaterThan(0)
    expect(c.ray.dx).toBeCloseTo(10 * Math.SQRT1_2)
    expect(c.ray.dy).toBeCloseTo(10 * Math.SQRT1_2)
  })
})
