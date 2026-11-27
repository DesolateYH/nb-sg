import { describe, it, expect } from 'vitest'
import { atlasAdvice } from '../shared/companion/atlasAdvice'
import { grandAtlasCounts } from '../shared/world/grandAtlas'

describe('atlasAdvice', () => {
  it('counts match', () => {
    const a = atlasAdvice()
    expect(a.counts).toEqual(grandAtlasCounts())
    expect(a.text).toContain('九域')
  })
})
