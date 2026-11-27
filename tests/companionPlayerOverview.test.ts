import { describe, it, expect } from 'vitest'
import { playerOverview } from '../shared/companion/playerOverview'

describe('playerOverview', () => {
  it('bad input gives empty lines', () => { expect(playerOverview(null)).toEqual([]) })
  it('valid input gives readable lines', () => {
    const lines = playerOverview({ level: 10, kills: 5, visited: [], inventory: [], stats: {} })
    expect(lines.length).toBeGreaterThan(0)
    expect(lines.every((s) => typeof s === 'string' && s.length > 0)).toBe(true)
  })
})
