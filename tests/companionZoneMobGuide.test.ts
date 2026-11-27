import { describe, it, expect } from 'vitest'
import { zoneMobGuide } from '../shared/companion/zoneMobGuide'
import { zoneMobMix } from '../shared/zoneMobMix'

describe('zoneMobGuide', () => {
  it('matches zone mix', () => {
    expect(zoneMobGuide('bamboo')).toEqual(zoneMobMix('bamboo'))
  })
  it('bad terrain gives empty', () => { expect(zoneMobGuide('constructor')).toEqual([]) })
})
