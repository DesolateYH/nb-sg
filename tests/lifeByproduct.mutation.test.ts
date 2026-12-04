import { describe, it, expect } from 'vitest'
import { byproductChancePct, rollByproduct } from '../shared/lifeByproduct'
import type { ProcessRecipe } from '../shared/lifeRecipes'

// 变异硬化：副产品的结构守卫——byproduct 为 null 时不能读 itemId 抛错，
// itemId 非字符串的副产品不算数（即使 chance 合法）。
const recipeWith = (byproduct: unknown): ProcessRecipe =>
  ({ byproduct } as unknown as ProcessRecipe)

describe('lifeByproduct 变异硬化', () => {
  it('byproduct 为 null 时视为没有副产品，不抛错', () => {
    const r = recipeWith(null)
    expect(() => byproductChancePct(r)).not.toThrow()
    expect(byproductChancePct(r)).toBe(0)
  })

  it('副产品的 itemId 非字符串时不算副产品，即使 chance 合法', () => {
    const r = recipeWith({ itemId: 5, chance: 0.5, count: 1 })
    expect(byproductChancePct(r)).toBe(0)
    for (let seed = 0; seed < 50; seed++) {
      expect(rollByproduct(r, seed)).toBeNull()
    }
  })
})
