import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { MILES, mileOf, reachedMiles, isReached, mileLine, mileIds } from '../shared/social/npcRelationshipMiles'

describe('关系里程碑', () => {
  it('每人都有里程碑', () => {
    for (const p of NPC_PROFILES) {
      const list = MILES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const m of list) expect(m.text.length).toBeGreaterThan(0)
    }
  })

  it('mileOf 按 id 取副本，未知给 null', () => {
    const p = NPC_PROFILES[0].id
    const m = MILES[p][0]
    const got = mileOf(p, m.id)!
    expect(got).toEqual(m)
    got.text = '污染'
    expect(mileOf(p, m.id)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(mileOf(bad, m.id)).toBeNull()
      expect(reachedMiles(bad, 100)).toEqual([])
      expect(isReached(bad, m.id, 100)).toBe(false)
      expect(mileLine(bad, m.id)).toBe('')
    }
  })

  it('reachedMiles 按交谈次数解锁', () => {
    const p = NPC_PROFILES[0].id
    expect(reachedMiles(p, 0).length).toBeLessThan(reachedMiles(p, 1000).length)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(reachedMiles(p, bad)).toEqual([])
    }
  })

  it('isReached 需次数够', () => {
    const p = NPC_PROFILES[0].id
    const m = MILES[p][MILES[p].length - 1]
    expect(isReached(p, m.id, m.minTalks)).toBe(true)
    expect(isReached(p, m.id, 0)).toBe(false)
  })

  it('mileIds 与 mileLine 守门', () => {
    const p = NPC_PROFILES[0].id
    expect(mileIds(p)).toContain(MILES[p][0].id)
    expect(mileLine(p, MILES[p][0].id)).toContain(MILES[p][0].text)
  })
})
