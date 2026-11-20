import { describe, it, expect } from 'vitest'
import * as cg from '../shared/craftGuide'
import { RECIPES } from '../shared/craft'

describe('craftGuide.recipeMaterialValue', () => {
  it('sums buyback value of a recipe material costs', () => {
    const r = RECIPES.find((x) => x.out === 'chitiezhongjian')!
    // costs: chitiekuang 6×55=330, dongwupi 3×15=45, canyu 2×34=68 → 443
    expect(cg.recipeMaterialValue(r)).toBe(443)
  })

  it('returns 0 for bad recipe / missing costs', () => {
    expect(cg.recipeMaterialValue(null as never)).toBe(0)
    expect(cg.recipeMaterialValue({} as never)).toBe(0)
  })

  it('skips fractional / non-positive counts (review failure scenario)', () => {
    // count 0.5 × lugen 20 = 10 是个安全整数，但件数非整数应跳过 → 0
    expect(cg.recipeMaterialValue({ costs: [{ itemId: 'lugen', count: 0.5 }] } as never)).toBe(0)
    expect(cg.recipeMaterialValue({ costs: [{ itemId: 'lugen', count: -1 }] } as never)).toBe(0)
  })
})
