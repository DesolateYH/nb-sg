import { describe, it, expect } from 'vitest'
import { combatLogGuide } from '../shared/companion/combatLogGuide'

describe('combatLogGuide', () => {
  it('formats valid rows and skips bad', () => {
    expect(combatLogGuide([{ name: '猕猴', damage: 30 }, { name: 'constructor', damage: NaN }])).toEqual(['猕猴 -30'])
  })
  it('bad input gives empty', () => { expect(combatLogGuide(null)).toEqual([]) })
})
