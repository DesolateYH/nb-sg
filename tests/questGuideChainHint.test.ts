import { describe, it, expect } from 'vitest'
import * as qg from '../shared/questGuide'
import { emptyStats } from '../shared/stats'

describe('questGuide.chainHint', () => {
  it('suggests a first bounty for a fresh character', () => {
    const hint = qg.chainHint({ level: 1, stats: emptyStats(), visited: [] })
    expect(hint).toContain('悬赏')
  })

  it('suggests travelling once bounties are done', () => {
    const hint = qg.chainHint({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: [],
    })
    expect(hint).toContain('驿站')
  })

  it('returns empty string for bad input', () => {
    expect(qg.chainHint(null as never)).toBe('')
  })
})
