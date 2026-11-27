import { describe, it, expect } from 'vitest'
import { COMPANION_MODULES, companionIndexStats } from '../shared/companion/companionIndex'

describe('companionIndex', () => {
  it('lists 100 unique module names', () => {
    expect(COMPANION_MODULES.length).toBe(100)
    expect(new Set(COMPANION_MODULES).size).toBe(100)
    expect(companionIndexStats()).toEqual({ modules: 100, unique: 100 })
  })
})
