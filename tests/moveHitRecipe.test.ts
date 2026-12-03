import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { moveHitRecipe } from '../shared/moveHitRecipe'

describe('moveHitRecipe 单招一次命中的伤害构成', () => {
  it('火炎蓄满：招式倍率 1.1，蓄气 0.6 秒再乘 1.3', () => {
    expect(moveHitRecipe(findMoveByName('yinyangshi', '火炎')!, 100, 0)).toEqual({
      steps: ['基础 100 × 招式 1.1 = 110', '蓄气 0.6 秒 × 1.3 = 143'],
      total: 143,
    })
  })

  it('非伤害招式没有命中构成', () => {
    expect(moveHitRecipe(findMoveByName('xianshushi', '回春术')!, 100, 0)).toEqual({ steps: [], total: 0 })
  })
})
