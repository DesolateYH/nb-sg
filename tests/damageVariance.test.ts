import { describe, expect, it } from 'vitest'
import { damageRange, rollDamage } from '../shared/damageVariance'

describe('伤害浮动：一次出招在基准附近波动（demo 自创）', () => {
  it('浮动区间 = 基准 ±10%，取整', () => {
    expect(damageRange(100)).toEqual({ min: 90, max: 110 })
    expect(damageRange(101)).toEqual({ min: 91, max: 111 })
  })

  it('roll=0 取下界、roll=1 取上界、roll=0.5 取基准', () => {
    expect(rollDamage(100, 0)).toBe(90)
    expect(rollDamage(100, 1)).toBe(110)
    expect(rollDamage(100, 0.5)).toBe(100)
  })

  it('自定义浮动幅度，夹在 0~0.5', () => {
    expect(rollDamage(100, 0, 0.2)).toBe(80)
    expect(rollDamage(100, 1, 2)).toBe(150)
    expect(rollDamage(100, 0.5, -1)).toBe(100)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(damageRange(Number.NaN)).toEqual({ min: 0, max: 0 })
    expect(rollDamage(Number.NaN, 0.5)).toBe(0)
    expect(rollDamage(100, Number.NaN)).toBe(0)
    expect(rollDamage(100, -1)).toBe(0)
    expect(rollDamage(100, 2)).toBe(0)
  })
})
