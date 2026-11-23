import { describe, it, expect } from 'vitest'
import { isRecipeId, recipeOf, isCrafted, craftSourceHint, RECIPES } from '../shared/craft'
import { forAll } from './helpers/forAll'
import { protoKey, typeConfusion } from './helpers/hostile'
import type { ItemId } from '../shared/types'

describe('craft 查表脏数据 fuzz', () => {
  it('isRecipeId 对原型链键与非字符串返回 false', () => {
    const p = forAll(protoKey, (k) => isRecipeId(k) === RECIPES.some((r) => r.out === k), { seed: 111, runs: 200 })
    expect(p.ok, JSON.stringify(p.error)).toBe(true)
    const t = forAll(typeConfusion, (v) => isRecipeId(v) === (typeof v === 'string' && RECIPES.some((r) => r.out === v)),
      { seed: 112, runs: 300 })
    expect(t.ok, JSON.stringify(t.error)).toBe(true)
  })

  it('recipeOf/ isCrafted / craftSourceHint 对脏键不抛且自洽', () => {
    const res = forAll(typeConfusion, (v) => {
      const id = v as ItemId
      const r = recipeOf(id)
      if (r !== null && !RECIPES.includes(r)) return false
      const crafted = isCrafted(id)
      if (crafted !== (r !== null)) return false
      return typeof craftSourceHint(id) === 'string'
    }, { seed: 113, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('每条配方都能反查到自身', () => {
    for (const r of RECIPES) {
      expect(isRecipeId(r.out)).toBe(true)
      expect(recipeOf(r.out)).toBe(r)
      expect(isCrafted(r.out)).toBe(true)
    }
  })
})
