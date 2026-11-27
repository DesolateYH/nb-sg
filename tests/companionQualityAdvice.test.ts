import { describe, it, expect } from 'vitest'
import { qualityAdvice } from '../shared/companion/qualityAdvice'
import { applyQuality, qualityMultiplier } from '../shared/equipQuality'
import { ZERO_ATTRS } from '../shared/attrs'

describe('qualityAdvice', () => {
  it('matches quality derivation', () => {
    expect(qualityAdvice(ZERO_ATTRS, 'blue').bonus).toEqual(applyQuality(ZERO_ATTRS, 'blue'))
    expect(qualityAdvice(ZERO_ATTRS, 'blue').mul).toBe(qualityMultiplier('blue'))
  })
  it('bad quality falls back to white', () => {
    expect(qualityAdvice(ZERO_ATTRS, 'constructor').mul).toBe(qualityMultiplier('white'))
  })
})
