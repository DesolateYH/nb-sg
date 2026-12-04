import { describe, expect, it } from 'vitest'
import { damageRecipeOf } from '../shared/damageRecipe'

describe('damageRecipe 变异硬化', () => {
  it('招式倍率显示保留两位：1.125 写作 1.13，不是三位小数', () => {
    expect(damageRecipeOf({ base: 100, mul: 1.125, castTime: 0, comboCount: 0 }).steps).toEqual([
      '基础 100 × 招式 1.13 = 113',
    ])
  })

  it('基础伤害恰为 0 或倍率恰为 0 时整体归零（边界含 0）', () => {
    expect(damageRecipeOf({ base: 0, mul: 1, castTime: 0, comboCount: 0 })).toEqual({ steps: [], total: 0 })
    expect(damageRecipeOf({ base: 100, mul: 0, castTime: 0, comboCount: 0 })).toEqual({ steps: [], total: 0 })
  })

  it('基础伤害与倍率恰为 1 仍然有效，写出一步', () => {
    expect(damageRecipeOf({ base: 1, mul: 1, castTime: 0, comboCount: 0 })).toEqual({
      steps: ['基础 1 × 招式 1 = 1'],
      total: 1,
    })
  })

  it('1 连不写连击步', () => {
    expect(damageRecipeOf({ base: 100, mul: 1, castTime: 0, comboCount: 1 })).toEqual({
      steps: ['基础 100 × 招式 1 = 100'],
      total: 100,
    })
  })

  it('恰好 2 连就写连击步', () => {
    const two = damageRecipeOf({ base: 100, mul: 1, castTime: 0, comboCount: 2 })
    expect(two.steps).toHaveLength(2)
    expect(two.steps[1]).toMatch(/^连击 2 连 × /)
  })

  it('连击数为小数时向下取整（2.5 计作 2 连，不进位成 3）', () => {
    const r = damageRecipeOf({ base: 100, mul: 1, castTime: 0, comboCount: 2.5 })
    expect(r.steps[1]).toMatch(/^连击 2 连 × /)
  })
})
