import { describe, it, expect } from 'vitest'
import { healPriority } from '../shared/companion/healPriority'

describe('healPriority', () => {
  it('lowest hp wins', () => {
    const ranks = [
      { id: 'a', hp: 100, score: 1, exact: 1 },
      { id: 'b', hp: 20, score: 1, exact: 1 },
    ]
    expect(healPriority(ranks)).toBe('b')
  })
  it('bad input gives null', () => {
    expect(healPriority(null)).toBeNull()
    expect(healPriority([{ id: 'a', hp: NaN, score: 1, exact: 1 }])).toBeNull()
  })
})
