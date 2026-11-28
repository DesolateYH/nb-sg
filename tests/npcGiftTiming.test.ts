import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { TIMINGS, timingOf, bestTime, giftAt, isGoodTime, timingIds } from '../shared/social/npcGiftTiming'

describe('赠礼时机', () => {
  it('每人都有赠礼时机', () => {
    for (const p of NPC_PROFILES) {
      const t = timingOf(p.id)!
      expect(t.text.length).toBeGreaterThan(0)
      expect(t.best).toBeGreaterThanOrEqual(0)
    }
  })

  it('timingOf 返回副本，未知给 null', () => {
    const t = timingOf('huolang')!
    t.text = '污染'
    expect(timingOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(timingOf(bad)).toBeNull()
      expect(bestTime(bad)).toBe(0)
      expect(giftAt(bad, 0)).toBe('')
      expect(isGoodTime(bad, 0)).toBe(false)
    }
  })

  it('bestTime / giftAt 一致', () => {
    for (const p of NPC_PROFILES) {
      expect(bestTime(p.id)).toBe(timingOf(p.id)!.best)
      expect(giftAt(p.id, bestTime(p.id)).length).toBeGreaterThan(0)
    }
  })

  it('isGoodTime 在最佳时段为真', () => {
    const t = timingOf('huolang')!
    expect(isGoodTime('huolang', t.best)).toBe(true)
    expect(isGoodTime('huolang', t.best + t.span)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isGoodTime('huolang', bad)).toBe(false)
    }
  })

  it('timingIds 覆盖全部', () => {
    expect(timingIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })
})
