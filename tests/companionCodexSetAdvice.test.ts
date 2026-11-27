import { describe, it, expect } from 'vitest'
import { codexSetAdvice } from '../shared/companion/codexSetAdvice'
import { activeSetBonuses } from '../shared/codexSetBonus'
import { emptyEquipped } from '../shared/equip'

describe('codexSetAdvice', () => {
  it('matches active sets', () => {
    expect(codexSetAdvice(emptyEquipped())).toEqual(activeSetBonuses(emptyEquipped()))
  })
  it('bad input gives empty', () => { expect(codexSetAdvice(null)).toEqual([]) })
})
