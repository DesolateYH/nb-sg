import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BOND, fateOf, fateScore, fateLine, isFated, fateIds } from '../shared/social/npcFateBond'

describe('NPC 缘分', () => {
  it('每人都有缘分条目', () => {
    for (const p of NPC_PROFILES) {
      const f = fateOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('fateOf 返回副本，未知给 null', () => {
    const f = fateOf('huolang')!
    f.text = '污染'
    expect(fateOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fateOf(bad)).toBeNull()
      expect(fateScore(bad)).toBe(0)
      expect(fateLine(bad)).toBe('')
      expect(isFated(bad)).toBe(false)
    }
  })

  it('fateIds 覆盖全部', () => {
    expect(fateIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('fateScore 与缘分一致，isFated 高分才算', () => {
    for (const p of NPC_PROFILES) expect(fateScore(p.id)).toBe(fateOf(p.id)!.score)
    const fated = NPC_PROFILES.find((p) => fateScore(p.id) >= 7)!
    expect(isFated(fated.id)).toBe(true)
    expect(isFated('nope')).toBe(false)
  })

  it('fateLine 含缘分文字', () => {
    expect(fateLine('huolang')).toContain(fateOf('huolang')!.text)
  })
})
