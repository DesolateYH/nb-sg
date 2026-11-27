import { describe, it, expect } from 'vitest'
import { skillCadence } from '../shared/companion/skillCadence'
import { attackCdFor } from '../shared/classes'

describe('skillCadence', () => {
  it('basic cd matches and cycle is max cd', () => {
    const c = skillCadence('jianshi', 20)
    expect(c.basicCd).toBe(attackCdFor('jianshi', 20))
    expect(c.cycle).toBeGreaterThanOrEqual(Math.max(c.basicCd, ...c.skills.map((s) => s.cd)))
  })
  it('bad class / level gives empty skills', () => {
    expect(skillCadence('constructor', 20).skills).toEqual([])
    expect(skillCadence('jianshi', NaN).basicCd).toBe(attackCdFor('jianshi', 1))
  })
})
