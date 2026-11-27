import { describe, it, expect } from 'vitest'
import { omenGuide } from '../shared/companion/omenGuide'
import { omenFor } from '../shared/world/weatherOmen'

describe('omenGuide', () => {
  it('matches omen', () => {
    expect(omenGuide('rain', 'bamboo')).toBe(omenFor('rain', 'bamboo'))
    expect(omenGuide('constructor', 'bamboo')).toBe('')
  })
})
