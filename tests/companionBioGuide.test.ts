import { describe, it, expect } from 'vitest'
import { bioGuide } from '../shared/companion/bioGuide'
import { bioOf } from '../shared/world/npcBiography'

describe('bioGuide', () => {
  it('matches bio name', () => {
    expect(bioGuide('huolang')).toBe(bioOf('huolang')!.name)
    expect(bioGuide('constructor')).toBe('')
  })
})
