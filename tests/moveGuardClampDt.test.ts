import { describe, expect, it } from 'vitest'
import { clampDt } from '../shared/moveGuard'

describe('clampDt — 帧间隔守门', () => {
  it('正常帧间隔原样返回', () => {
    expect(clampDt(16)).toBe(16)
    expect(clampDt(16.7, 50)).toBeCloseTo(16.7, 6)
  })

  it('超过上限钳到上限（切后台回来的巨跳不喂给平滑器）', () => {
    expect(clampDt(5000, 50)).toBe(50)
    expect(clampDt(51, 50)).toBe(50)
  })

  it('恰好等于上限不翻倍', () => {
    expect(clampDt(50, 50)).toBe(50)
  })

  it('零与负帧间隔返回 0', () => {
    expect(clampDt(0)).toBe(0)
    expect(clampDt(-16)).toBe(0)
  })

  it('非有限 dt 或非法上限返回 0', () => {
    expect(clampDt(NaN)).toBe(0)
    expect(clampDt(Infinity)).toBe(0)
    expect(clampDt(-Infinity)).toBe(0)
    expect(clampDt(16, NaN)).toBe(0)
    expect(clampDt(16, Infinity)).toBe(0)
    expect(clampDt(16, 0)).toBe(0)
    expect(clampDt(16, -1)).toBe(0)
  })
})
