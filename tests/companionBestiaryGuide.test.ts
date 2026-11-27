import { describe, it, expect } from 'vitest'
import { bestiaryGuide } from '../shared/companion/bestiaryGuide'
import { zoneBestiary } from '../shared/zoneBestiary'

describe('bestiaryGuide', () => {
  it('matches bestiary', () => {
    expect(bestiaryGuide('bamboo')).toEqual(zoneBestiary('bamboo'))
    expect(bestiaryGuide('constructor')).toBeNull()
  })
})
