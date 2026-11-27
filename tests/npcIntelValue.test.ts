import { describe, it, expect } from 'vitest'
import { VALUES, valueOf, valueLine, isValuable, valuedRumors, valueRank } from '../shared/rumor/npcIntelValue'

describe('情报价值', () => {
  it('每条情报都有价值', () => {
    expect(Object.keys(VALUES).length).toBeGreaterThan(0)
    for (const v of Object.values(VALUES)) expect(v).toBeGreaterThan(0)
  })

  it('valueOf 按 id 取，未知给 0', () => {
    const id = valuedRumors()[0]
    expect(valueOf(id)).toBe(VALUES[id])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(valueOf(bad)).toBe(0)
      expect(valueLine(bad)).toBe('')
      expect(isValuable(bad)).toBe(false)
      expect(valueRank(bad)).toBe(0)
    }
  })

  it('isValuable 只认高价值', () => {
    const id = valuedRumors()[0]
    expect(isValuable(id, VALUES[id])).toBe(true)
    expect(isValuable(id, VALUES[id] + 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isValuable(id, bad)).toBe(false)
    }
  })

  it('valueRank 是名次（从 1 起）', () => {
    expect(valueRank(valuedRumors()[0])).toBeGreaterThanOrEqual(1)
  })

  it('valuedRumors / valueLine 守门', () => {
    expect(valuedRumors().length).toBe(Object.keys(VALUES).length)
    expect(valueLine(valuedRumors()[0])).toContain(String(VALUES[valuedRumors()[0]]))
  })
})
