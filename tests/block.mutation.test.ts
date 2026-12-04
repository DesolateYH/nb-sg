import { describe, expect, it } from 'vitest'
import { blockChanceOf, resolveBlock } from '../shared/block'

describe('格挡变异硬化：属性净化与判定边界', () => {
  it('负属性与字符串属性按 0 处理，不把负数或数字字符串计入格挡率', () => {
    expect(blockChanceOf({ tizhi: -100, minjie: 20 } as never)).toBeCloseTo(0.2, 10)
    expect(blockChanceOf({ tizhi: '100' } as never)).toBe(0)
  })

  it('格挡判定用 roll >= 格挡率 即不格挡（等于边界不算格挡）', () => {
    expect(resolveBlock(100, 0.2, 0.4, 0.2)).toEqual({ damage: 100, blocked: false })
  })

  it('负伤害输入归零，不把负伤害原样放行', () => {
    expect(resolveBlock(-50, 0.2, 0.4, 0.9).damage).toBe(0)
    // 负零也要归为 +0，toBe/toEqual 对 ±0 区分
    expect(Object.is(resolveBlock(-0, 0.2, 0.4, 0.9).damage, 0)).toBe(true)
  })

  it('减伤后溢出为 Infinity 时归零，不把 Infinity 当伤害', () => {
    expect(resolveBlock(Number.MAX_VALUE, 1, 0, 0).damage).toBe(0)
  })
})
