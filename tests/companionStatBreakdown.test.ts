import { describe, it, expect } from 'vitest'
import { statBreakdown } from '../shared/companion/statBreakdown'
import { maxHpFor, attackCdFor, powerFor } from '../shared/classes'

describe('statBreakdown', () => {
  it('matches class derived numbers', () => {
    const s = statBreakdown('jianshi', 20, undefined)
    expect(s.hp).toBe(maxHpFor('jianshi', 20))
    expect(s.cd).toBe(attackCdFor('jianshi', 20))
    expect(s.phys).toBe(powerFor('jianshi', 20, 'phys'))
  })
  it('bad class gives zeros and hostile bonus is ignored', () => {
    expect(statBreakdown('constructor', 20, undefined)).toEqual({ hp: 0, cd: 0, phys: 0, magic: 0 })
    expect(statBreakdown('jianshi', 20, NaN).hp).toBe(maxHpFor('jianshi', 20))
  })
})
