import { describe, it, expect } from 'vitest'
import { materialAdvice } from '../shared/companion/materialAdvice'

describe('materialAdvice', () => {
  it('subtracts owned counts', () => {
    const recipe = { costs: [{ itemId: 'zhusun', count: 5 }, { itemId: 'lugen', count: 3 }] }
    expect(materialAdvice(recipe, [{ itemId: 'zhusun', count: 2 }])).toEqual([
      { itemId: 'zhusun', need: 3, have: 2 },
      { itemId: 'lugen', need: 3, have: 0 },
    ])
  })
  it('bad input gives empty', () => {
    expect(materialAdvice(null, [])).toEqual([])
    expect(materialAdvice({ costs: [{ itemId: 'zhusun', count: NaN }] }, [])).toEqual([])
  })
})
