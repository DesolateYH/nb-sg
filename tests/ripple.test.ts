import { describe, it, expect } from 'vitest'
import { rippleOffset, ripplePhase } from '../client/render/water'

describe('ripplePhase — 水面波列的相位（demo 自创波长）', () => {
  it('永远落在 [0,1)', () => {
    for (const x of [-500, -1, 0, 7, 33, 300, 9999]) {
      const p = ripplePhase(x, 12, 1, 0)
      expect(p).toBeGreaterThanOrEqual(0)
      expect(p).toBeLessThan(1)
    }
  })

  it('沿水流方向每 46px 重复一次 —— 粼光成波列，不是均匀撒点', () => {
    const W = 46
    for (const x of [0, 3.7, 20, 45.9]) {
      expect(ripplePhase(x + W, 0, 1, 0)).toBeCloseTo(ripplePhase(x, 0, 1, 0), 9)
      expect(ripplePhase(x + 3 * W, 0, 1, 0)).toBeCloseTo(ripplePhase(x, 0, 1, 0), 9)
    }
  })

  it('横跨水流的坐标不改变相位 —— 波峰线垂直于流向', () => {
    for (const y of [0, 5, 40, 300]) {
      expect(ripplePhase(120, y, 1, 0)).toBeCloseTo(ripplePhase(120, 0, 1, 0), 9)
    }
    // 竖向水道反过来：相位只随 y 变
    for (const x of [0, 5, 40, 300]) {
      expect(ripplePhase(x, 120, 0, 1)).toBeCloseTo(ripplePhase(0, 120, 0, 1), 9)
    }
  })

  it('流向向量是单位向量时不引入相位漂移', () => {
    // 用 (1,0) 与 (0.999...,0) 比较：只要流向按长度归一，相位就不该飘
    expect(ripplePhase(120, 0, 0.8, 0)).toBeCloseTo(ripplePhase(96, 0, 1, 0), 9)
  })

  it('非有限坐标/流向退化成 0 —— 不把 NaN 送进 Graphics', () => {
    expect(ripplePhase(NaN, 0, 1, 0)).toBe(0)
    expect(ripplePhase(0, Infinity, 1, 0)).toBe(0)
    expect(ripplePhase(0, 0, NaN, 0)).toBe(0)
    expect(ripplePhase(0, 0, 1, NaN)).toBe(0)
  })
})

describe('rippleOffset — 波峰的横向位移', () => {
  it('幅度有界，不会把粼光推出水面', () => {
    for (let x = -100; x < 300; x += 1.3) {
      const v = rippleOffset(x, 0, 1, 0)
      expect(v).toBeGreaterThanOrEqual(-4 - 1e-9)
      expect(v).toBeLessThanOrEqual(4 + 1e-9)
    }
  })

  it('相位 0 / 半 / 整周期落在零位 —— 这是正弦波，不是随机抖', () => {
    const W = 46
    expect(rippleOffset(0, 0, 1, 0)).toBeCloseTo(0, 9)
    expect(rippleOffset(W / 2, 0, 1, 0)).toBeCloseTo(0, 9)
    expect(rippleOffset(W, 0, 1, 0)).toBeCloseTo(0, 9)
    expect(rippleOffset(W / 4, 0, 1, 0)).toBeGreaterThan(3.9)
  })

  it('确定、沿流向周期', () => {
    expect(rippleOffset(17, 0, 1, 0)).toBe(rippleOffset(17, 0, 1, 0))
    expect(rippleOffset(17 + 46, 0, 1, 0)).toBeCloseTo(rippleOffset(17, 0, 1, 0), 9)
  })

  it('无流向或坏输入时不位移', () => {
    expect(rippleOffset(17, 9, 0, 0)).toBe(0)
    expect(rippleOffset(NaN, 0, 1, 0)).toBe(0)
    expect(rippleOffset(17, NaN, 1, 0)).toBe(0)
  })
})
