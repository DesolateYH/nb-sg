import { describe, expect, it } from 'vitest'
import { clampMoveVector } from '../shared/moveGuard'

describe('clampMoveVector — 斜向速度归一化', () => {
  it('斜向输入被夹到上限，不再比直线快', () => {
    const v = clampMoveVector(1, 1, 1)
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1, 6)
    expect(v.x).toBeCloseTo(Math.SQRT1_2, 6)
    expect(v.y).toBeCloseTo(Math.SQRT1_2, 6)
  })

  it('短于上限的向量原样返回，不被放大', () => {
    expect(clampMoveVector(0.3, 0.4, 1)).toEqual({ x: 0.3, y: 0.4 })
  })

  it('零向量保持为零', () => {
    expect(clampMoveVector(0, 0, 5)).toEqual({ x: 0, y: 0 })
  })

  it('恰好等于上限时不缩放', () => {
    expect(clampMoveVector(3, 4, 5)).toEqual({ x: 3, y: 4 })
  })

  it('非有限分量或不合法上限一律返回零向量', () => {
    expect(clampMoveVector(NaN, 1, 1)).toEqual({ x: 0, y: 0 })
    expect(clampMoveVector(1, Infinity, 1)).toEqual({ x: 0, y: 0 })
    expect(clampMoveVector(1, 1, NaN)).toEqual({ x: 0, y: 0 })
    expect(clampMoveVector(1, 1, Infinity)).toEqual({ x: 0, y: 0 })
    expect(clampMoveVector(1, 1, 0)).toEqual({ x: 0, y: 0 })
    expect(clampMoveVector(1, 1, -1)).toEqual({ x: 0, y: 0 })
  })

  it('极大的有限输入不因 hypot 溢出而丢方向（falsifier 场景）', () => {
    const v = clampMoveVector(1.5e308, 1.5e308, 5)
    expect(Number.isFinite(v.x) && Number.isFinite(v.y)).toBe(true)
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(5, 5)
    expect(v.x).toBeCloseTo(5 * Math.SQRT1_2, 5)
  })

  it('返回新对象，不复用入参', () => {
    const v = clampMoveVector(2, 0, 1)
    v.x = 999
    expect(clampMoveVector(2, 0, 1)).toEqual({ x: 1, y: 0 })
  })
})
