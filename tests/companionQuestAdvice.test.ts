import { describe, it, expect } from 'vitest'
import { questAdvice } from '../shared/companion/questAdvice'

describe('questAdvice', () => {
  it('bad input gives empty hint', () => { expect(questAdvice(null)).toBe('') })
  it('valid input gives a string hint', () => {
    expect(typeof questAdvice({ level: 1, stats: { bounties: 0 }, visited: [] })).toBe('string')
  })
})
