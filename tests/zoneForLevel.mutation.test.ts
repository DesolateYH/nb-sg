import { describe, expect, it } from 'vitest'
import { zoneForLevel } from '../shared/zoneForLevel'

describe('等级推荐地带变异硬化（zoneForLevel）', () => {
  it('等级带边界按闭区间归属：1、5 级在竹林，6 级起溪谷，7 级古迹，8 级乱石岗', () => {
    expect(zoneForLevel(1)).toBe('bamboo')
    expect(zoneForLevel(2)).toBe('bamboo')
    expect(zoneForLevel(5)).toBe('bamboo')
    expect(zoneForLevel(6)).toBe('creek')
    expect(zoneForLevel(7)).toBe('ruins')
    expect(zoneForLevel(8)).toBe('scree')
    expect(zoneForLevel(9)).toBe('scree')
  })

  it('超出最高带的等级推荐乱石岗（最外带）', () => {
    expect(zoneForLevel(10)).toBe('scree')
    expect(zoneForLevel(999)).toBe('scree')
  })

  it('0 级与小数等级退化到竹林（内带），不因小数落进外带', () => {
    expect(zoneForLevel(0)).toBe('bamboo')
    expect(zoneForLevel(6.5)).toBe('bamboo')
    expect(zoneForLevel(-3)).toBe('bamboo')
  })

  it('非有限等级退化到竹林', () => {
    expect(zoneForLevel(Number.NaN)).toBe('bamboo')
    expect(zoneForLevel(Number.POSITIVE_INFINITY)).toBe('bamboo')
  })
})
