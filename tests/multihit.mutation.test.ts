import { describe, expect, it } from 'vitest'
import { clampHits, multiHitDamages } from '../shared/multihit'

describe('多段打击变异硬化：段数向下取整、零基础伤害、溢出为无穷的每段', () => {
  it('小数段数向下取整（2.5 段是 2 段，不进位）', () => {
    expect(clampHits(2.5)).toBe(2)
  })

  it('基础伤害为 0 时整次出招没有任何段，不产生 0 伤害的空段', () => {
    expect(multiHitDamages(0, 3, 0.5)).toEqual([])
  })

  it('每段伤害溢出成无穷时按 0 处理，不输出 Infinity', () => {
    expect(multiHitDamages(Number.MAX_VALUE, 1, 2)).toEqual([0])
  })
})
