import { describe, expect, it } from 'vitest'
import { damageRecipeOf } from '../shared/damageRecipe'

describe('damageRecipe 伤害构成', () => {
  it('无蓄气无连击：只有招式倍率一步', () => {
    expect(damageRecipeOf({ base: 100, mul: 1.6, castTime: 0, comboCount: 0 })).toEqual({
      steps: ['基础 100 × 招式 1.6 = 160'],
      total: 160,
    })
  })

  it('蓄气与连击按顺序逐步相乘，每步取整，写出每一步的因子', () => {
    expect(damageRecipeOf({ base: 100, mul: 1.1, castTime: 0.6, comboCount: 3 })).toEqual({
      steps: [
        '基础 100 × 招式 1.1 = 110',
        '蓄气 0.6 秒 × 1.3 = 143',
        '连击 3 连 × 1.1 = 157',
      ],
      total: 157,
    })
  })

  it('非法基础伤害或倍率整体归零，不输出步骤', () => {
    expect(damageRecipeOf({ base: NaN, mul: 1, castTime: 0, comboCount: 0 })).toEqual({ steps: [], total: 0 })
    expect(damageRecipeOf({ base: 100, mul: Infinity, castTime: 0, comboCount: 0 })).toEqual({ steps: [], total: 0 })
  })
})
