import { describe, expect, it } from 'vitest'
import { isExecutable, executeDamage, EXECUTE_THRESHOLD } from '../shared/execute'

describe('斩杀：目标生命低于阈值时追加处决伤害（demo 自创）', () => {
  it('默认阈值 25%：残血可斩，健康不可斩', () => {
    expect(EXECUTE_THRESHOLD).toBeCloseTo(0.25, 10)
    expect(isExecutable(20, 100)).toBe(true)
    expect(isExecutable(30, 100)).toBe(false)
    expect(isExecutable(25, 100)).toBe(true)
  })

  it('斩杀命中按目标缺失生命追伤并封顶', () => {
    expect(executeDamage(100, 20, 100)).toBeGreaterThan(100)
    expect(executeDamage(100, 100, 100)).toBe(100)
    expect(executeDamage(100, 0, 1000)).toBeLessThanOrEqual(1000)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(isExecutable(Number.NaN, 100)).toBe(false)
    expect(isExecutable(20, 0)).toBe(false)
    expect(executeDamage(Number.NaN, 20, 100)).toBe(0)
    // 血量脏读数只意味着「无法判定斩杀」，基础伤害仍照常结算
    expect(executeDamage(100, Number.NaN, 100)).toBe(100)
  })
})
