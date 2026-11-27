import { describe, it, expect } from 'vitest'
import { underworldAdvice } from '../shared/companion/underworldAdvice'
import { layerOf } from '../shared/world/underworld'

describe('underworldAdvice', () => {
  it('matches layer name', () => {
    expect(underworldAdvice(0)).toBe(layerOf(0)!.name)
    expect(underworldAdvice(NaN)).toBe('')
  })
})
