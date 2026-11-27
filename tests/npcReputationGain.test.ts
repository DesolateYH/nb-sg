import { describe, it, expect } from 'vitest'
import {
  GAINS, gainOf, repFrom, gainLine, isRepAction, gainActions,
} from '../shared/social/npcReputationGain'

describe('声望获取', () => {
  it('声望行为表非空，增量为整数', () => {
    expect(Object.keys(GAINS).length).toBeGreaterThan(0)
    for (const v of Object.values(GAINS)) expect(Number.isInteger(v)).toBe(true)
  })

  it('gainOf 按行为取，未知给 0', () => {
    const action = gainActions()[0]
    expect(gainOf(action)).toBe(GAINS[action])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(gainOf(bad)).toBe(0)
      expect(gainLine(bad)).toBe('')
      expect(isRepAction(bad)).toBe(false)
    }
  })

  it('repFrom 累计多个行为的声望，坏计数退 0', () => {
    const actions = gainActions()
    expect(repFrom([{ action: actions[0], count: 2 }])).toBe(GAINS[actions[0]] * 2)
    expect(repFrom([])).toBe(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(repFrom([{ action: actions[0], count: bad }])).toBe(0)
    }
    expect(repFrom('not-array' as any)).toBe(0)
  })

  it('gainActions 列全部行为，isRepAction 守门', () => {
    for (const a of gainActions()) expect(isRepAction(a)).toBe(true)
    expect(isRepAction('nope')).toBe(false)
  })

  it('gainLine 含行为与增量', () => {
    const a = gainActions()[0]
    expect(gainLine(a)).toContain(a)
    expect(gainLine(a)).toContain(String(GAINS[a]))
  })
})
