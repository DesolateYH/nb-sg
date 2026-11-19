import { describe, it, expect } from 'vitest'
import { clampToRange } from '../shared/aim'
import type { MapDef } from '../shared/map'

const map = { width: 9600, height: 9600 } as MapDef

describe('极小射程的落点夹取', () => {
  it('亚毫米距离超出射程时也要夹回射程内', () => {
    const p = { x: 10, y: 10 }
    const r = clampToRange(map, p.x, p.y, 0, 0.0005, 10.0008, 10)
    // 归一化后的取整会有浮点噪声，比到浮点精度
    expect(Math.hypot(r.x - p.x, r.y - p.y)).toBeCloseTo(0.0005, 9)
  })

  it('点在自己脚下不产生 NaN，正常射程夹取不变', () => {
    const exact = clampToRange(map, 100, 100, 0, 50, 100, 100)
    expect(Number.isFinite(exact.x)).toBe(true)
    expect(exact.x).toBe(100)
    const far = clampToRange(map, 100, 100, 0, 50, 1000, 100)
    expect(Math.hypot(far.x - 100, far.y - 100)).toBeCloseTo(50, 6)
  })
})
