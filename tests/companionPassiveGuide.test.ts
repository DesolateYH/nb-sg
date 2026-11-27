import { describe, it, expect } from 'vitest'
import { passiveGuide } from '../shared/companion/passiveGuide'
import { passiveOf, passiveBonusAt } from '../shared/classPassive'

describe('passiveGuide', () => {
  it('matches passive derivation', () => {
    expect(passiveGuide('jianshi', 20).passive).toEqual(passiveOf('jianshi', 20))
    expect(passiveGuide('jianshi', 20).bonus).toEqual(passiveBonusAt('jianshi', 20))
  })
  it('bad class gives null', () => { expect(passiveGuide('constructor', 20).passive).toBeNull() })
})
