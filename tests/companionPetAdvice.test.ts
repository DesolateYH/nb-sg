import { describe, it, expect } from 'vitest'
import { petAdvice } from '../shared/companion/petAdvice'
import { petAttrsAtLevel } from '../shared/pet'

describe('petAdvice', () => {
  it('matches pet attrs', () => {
    expect(petAdvice('kun', 10).attrs).toEqual(petAttrsAtLevel('kun', 10))
  })
  it('bad id gives null attrs', () => {
    expect(petAdvice('constructor', 10).attrs).toBeNull()
  })
})
