import { describe, it, expect } from 'vitest'
import { lifestealRatio, lifestealAmount } from '../shared/lifesteal'

// 变异硬化：钉住层数小数向下取整、叠加溢出为非有限时整体判 0、
// 非有限的每层加成不污染基础比例、以及上限为 Infinity 的血量守卫。
describe('lifesteal 变异硬化', () => {
  it('层数小数向下取整：1.5 层按 1 层算（0.1 + 0.05 = 0.15）', () => {
    expect(lifestealRatio(0.1, 1.5, 0.05)).toBeCloseTo(0.15, 10)
  })

  it('层数×每层加成溢出为非有限时整体按 0 处理，不夹成 100%', () => {
    expect(lifestealRatio(0.1, 1e308, 1e10)).toBe(0)
  })

  it('每层加成非有限时不污染基础比例：0 层 + Infinity 加成仍是基础 10%', () => {
    expect(lifestealRatio(0.1, 0, Infinity)).toBeCloseTo(0.1, 10)
  })

  it('上限为 Infinity 的生命值视为脏输入，不回血', () => {
    expect(lifestealAmount(100, 0.1, 50, Infinity)).toBe(0)
  })
})
