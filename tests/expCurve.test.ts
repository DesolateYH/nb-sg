import { describe, expect, it } from 'vitest'
import { EXP_CURVE_MAX_LEVEL, EXP_CURVES, expToNextWith, totalExpTo } from '../shared/expCurve'
import { expToNext } from '../shared/constants'

describe('经验曲线：可切换的升级门槛（demo 自创变体）', () => {
  it('linear 曲线与现有 expToNext 逐位一致', () => {
    for (const lv of [1, 2, 10, 50, 155]) {
      expect(expToNextWith(lv, 'linear')).toBe(expToNext(lv))
    }
  })

  it('三种曲线都随等级单调递增', () => {
    for (const curve of Object.keys(EXP_CURVES) as (keyof typeof EXP_CURVES)[]) {
      for (const lv of [1, 5, 10]) {
        expect(expToNextWith(lv + 1, curve)).toBeGreaterThan(expToNextWith(lv, curve))
      }
    }
  })

  it('totalExpTo 汇总从 1 级升到该级所需总经验', () => {
    expect(totalExpTo(1, 'linear')).toBe(0)
    expect(totalExpTo(3, 'linear')).toBe(expToNext(1) + expToNext(2))
    expect(totalExpTo(10, 'gentle')).toBeGreaterThan(totalExpTo(10, 'linear'))
  })

  it('脏等级/未知曲线不抛错不产 NaN', () => {
    expect(expToNextWith(Number.NaN, 'linear')).toBe(expToNext(1))
    expect(expToNextWith(-5, 'linear')).toBe(expToNext(1))
    expect(expToNextWith(10, 'unknown' as never)).toBe(expToNext(10))
    expect(totalExpTo(Number.NaN, 'linear')).toBe(0)
    // 有限但超大的等级必须被夹住，不能让 totalExpTo 空转几十亿次
    expect(totalExpTo(1e308, 'linear')).toBe(totalExpTo(EXP_CURVE_MAX_LEVEL, 'linear'))
    expect(totalExpTo(1e8, 'steep')).toBe(totalExpTo(EXP_CURVE_MAX_LEVEL, 'steep'))
  })
})
