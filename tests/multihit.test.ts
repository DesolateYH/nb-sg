import { describe, expect, it } from 'vitest'
import { clampHits, multiHitDamages } from '../shared/multihit'

describe('多段打击：一次出招拆成多次结算（demo 自创）', () => {
  it('命中数夹在 1~10', () => {
    expect(clampHits(0)).toBe(1)
    expect(clampHits(3)).toBe(3)
    expect(clampHits(100)).toBe(10)
    expect(clampHits(Number.NaN)).toBe(1)
  })

  it('每段伤害 = 基础 × 每段比例，向下取整', () => {
    expect(multiHitDamages(100, 3, 0.4)).toEqual([40, 40, 40])
    expect(multiHitDamages(99, 2, 0.5)).toEqual([49, 49])
  })

  it('总伤害随段数增长但受段数上限约束', () => {
    const two = multiHitDamages(100, 2, 0.5).reduce((a, b) => a + b, 0)
    const five = multiHitDamages(100, 5, 0.5).reduce((a, b) => a + b, 0)
    expect(five).toBeGreaterThan(two)
    expect(multiHitDamages(100, 100, 0.5)).toHaveLength(10)
  })

  it('脏输入不抛错不产 NaN / 负伤害', () => {
    expect(multiHitDamages(Number.NaN, 3, 0.5)).toEqual([])
    expect(multiHitDamages(-10, 3, 0.5)).toEqual([])
    expect(multiHitDamages(100, 3, Number.NaN)).toEqual([0, 0, 0])
    expect(multiHitDamages(100, 3, -1)).toEqual([0, 0, 0])
  })
})
