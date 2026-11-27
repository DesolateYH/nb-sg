import { describe, it, expect } from 'vitest'
import { islandAdvice } from '../shared/companion/islandAdvice'
import { altitudeBand } from '../shared/world/skyIslands'

describe('islandAdvice', () => {
  it('matches altitude band', () => {
    expect(islandAdvice(100)).toBe(altitudeBand(100)!.name)
    expect(islandAdvice(NaN)).toBe('')
  })
})
