import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  RECOMMENDS, recommendOf, recommendScore, recommendLine, isRecommended, recommendTargets,
} from '../shared/npc/npcRecommend'

describe('NPC 举荐', () => {
  it('每人都有举荐条目', () => {
    for (const p of NPC_PROFILES) {
      const r = recommendOf(p.id)!
      expect(r.target.length).toBeGreaterThan(0)
      expect(r.minRep).toBeGreaterThan(0)
    }
  })

  it('recommendOf 返回副本，未知给 null', () => {
    const r = recommendOf('huolang')!
    r.target = '污染'
    expect(recommendOf('huolang')!.target).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(recommendOf(bad)).toBeNull()
      expect(recommendScore(bad, 100)).toBe(0)
      expect(recommendLine(bad, 100)).toBe('')
      expect(isRecommended(bad, 100)).toBe(false)
      expect(recommendTargets(bad)).toEqual([])
    }
  })

  it('recommendScore 由声望与门槛现算，坏声望退 0', () => {
    const r = recommendOf('huolang')!
    expect(recommendScore('huolang', 100)).toBeGreaterThan(0)
    expect(recommendScore('huolang', 0)).toBe(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(recommendScore('huolang', bad)).toBe(0)
    }
  })

  it('isRecommended 只认声望够', () => {
    const r = recommendOf('huolang')!
    expect(isRecommended('huolang', r.minRep)).toBe(true)
    expect(isRecommended('huolang', r.minRep - 1)).toBe(false)
  })

  it('recommendTargets / recommendLine 守门', () => {
    expect(recommendTargets()).toContain(recommendOf('huolang')!.target)
    expect(recommendLine('huolang', 100).length).toBeGreaterThan(0)
  })
})
