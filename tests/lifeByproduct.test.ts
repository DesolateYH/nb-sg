import { describe, it, expect } from 'vitest'
import {
  hash01, byproductChancePct, byproductText, rollByproduct, rollByproductCount,
} from '../shared/lifeByproduct'
import { recipeById, type ProcessRecipe } from '../shared/lifeRecipes'
import type { ItemId } from '../shared/types'

function withChance(chance: number): ProcessRecipe {
  const base = recipeById('p_zhusi')!
  return { ...base, byproduct: { itemId: 'zhuxie' as ItemId, count: 2, chance } }
}

describe('加工副产品', () => {
  it('hash01 确定、落在 [0,1)，坏种子给 0', () => {
    expect(hash01(42)).toBe(hash01(42))
    for (const s of [0, 1, 2, 42, -7, 1e6]) {
      const v = hash01(s)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
    expect(new Set([1, 2, 3, 4, 5].map(hash01)).size).toBeGreaterThan(1)
    expect(hash01(NaN)).toBe(0)
    expect(hash01(Infinity)).toBe(0)
  })

  it('超大有限种子也不能溢出成 NaN：1e308 折成 0，0% 概率不中', () => {
    expect(hash01(1e308)).toBe(0)
    expect(rollByproduct(withChance(0), 1e308)).toBe(null)
    expect(rollByproductCount(withChance(0), 1e308)).toBe(0)
  })

  it('概率换整数百分比；无副产品/坏输入为 0，越界夹到 0..100', () => {
    expect(byproductChancePct(recipeById('p_zhusi'))).toBe(50)
    expect(byproductChancePct(recipeById('p_tieding'))).toBe(40)
    expect(byproductChancePct(recipeById('p_huichunsan'))).toBe(0)
    expect(byproductChancePct(withChance(0))).toBe(0)
    expect(byproductChancePct(withChance(1))).toBe(100)
    expect(byproductChancePct(withChance(2))).toBe(100)
    expect(byproductChancePct(withChance(-1))).toBe(0)
    for (const bad of [NaN, Infinity, '0.5', null] as any[]) {
      expect(byproductChancePct(withChance(bad))).toBe(0)
    }
    expect(byproductChancePct(null)).toBe(0)
  })

  it('掷副产品：0 概率永不中，1 概率必中；无副产品与坏种子不中', () => {
    for (let s = 0; s < 30; s++) {
      expect(rollByproduct(withChance(0), s)).toBe(null)
      expect(rollByproduct(withChance(1), s)?.itemId).toBe('zhuxie')
    }
    expect(rollByproduct(recipeById('p_huichunsan'), 1)).toBe(null)
    for (const bad of [NaN, Infinity, '1', null, undefined] as any[]) {
      expect(rollByproduct(withChance(1), bad)).toBe(null)
    }
    expect(rollByproduct(null, 1)).toBe(null)
  })

  it('同种子结果一致；0.5 概率下 1..50 里两种结果都出现', () => {
    const r = withChance(0.5)
    const got = [1, 2, 3, 4, 5].map((s) => rollByproduct(r, s) !== null)
    expect(got).toEqual([1, 2, 3, 4, 5].map((s) => rollByproduct(r, s) !== null))
    const outcomes = new Set(Array.from({ length: 50 }, (_, i) => rollByproduct(r, i + 1) !== null))
    expect(outcomes.size).toBe(2)
  })

  it('掷中的件数只取安全正整数，否则 0', () => {
    const r = withChance(1)
    expect(rollByproductCount(r, 1)).toBe(2)
    expect(rollByproductCount(recipeById('p_huichunsan'), 1)).toBe(0)
    const badCount = { ...r, byproduct: { itemId: 'zhuxie' as ItemId, count: -3, chance: 1 } }
    expect(rollByproductCount(badCount, 1)).toBe(0)
    const zero = { ...r, byproduct: { itemId: 'zhuxie' as ItemId, count: 0, chance: 1 } }
    expect(rollByproductCount(zero, 1)).toBe(0)
  })

  it('副产品文案给玩家读：名字 + 百分比；没有副产品给空串', () => {
    expect(byproductText(recipeById('p_zhusi'))).toBe('副产品：竹屑（50% 几率）')
    expect(byproductText(recipeById('p_tieding'))).toBe('副产品：矿渣（40% 几率）')
    expect(byproductText(recipeById('p_huichunsan'))).toBe('')
    expect(byproductText(null)).toBe('')
  })
})
