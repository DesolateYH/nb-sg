import { describe, it, expect } from 'vitest'
import { bountyAdvice } from '../shared/companion/bountyAdvice'
import { BOUNTIES } from '../shared/bounty'

describe('bountyAdvice', () => {
  it('lists eligible bounties for level', () => {
    const rows = bountyAdvice(1)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((r) => BOUNTIES[r.id as keyof typeof BOUNTIES].level <= 1)).toBe(true)
  })
  it('bad level gives empty', () => { expect(bountyAdvice(NaN)).toEqual([]) })
})
