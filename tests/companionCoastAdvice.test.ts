import { describe, it, expect } from 'vitest'
import { coastAdvice } from '../shared/companion/coastAdvice'
import { distanceToCoast } from '../shared/world/coastline'

describe('coastAdvice', () => {
  it('matches distance', () => {
    expect(coastAdvice(4800, 4800).dist).toBe(distanceToCoast(4800, 4800))
  })
  it('bad coords give empty', () => {
    expect(coastAdvice(NaN, 0)).toEqual({ dist: 0, ports: [] })
  })
})
