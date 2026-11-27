import { describe, it, expect } from 'vitest'
import { rareEliteGuide } from '../shared/companion/rareEliteGuide'
import { rareEliteAt } from '../shared/rareElite'

describe('rareEliteGuide', () => {
  it('matches elite at tick', () => {
    const e = rareEliteAt(0)
    expect(rareEliteGuide(0)).toEqual(e ? { id: e.spawnId, name: e.name } : { id: '', name: '' })
  })
  it('bad tick gives empty', () => { expect(rareEliteGuide(NaN)).toEqual({ id: '', name: '' }) })
})
