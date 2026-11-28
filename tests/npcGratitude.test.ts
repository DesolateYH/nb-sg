import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GRATITUDES, gratitudeOf, gratitudeLine, gratitudeLevel, isGrateful, gratitudeIds } from '../shared/social/npcGratitude'

describe('NPC 感激', () => {
  it('每人都有感激', () => {
    for (const p of NPC_PROFILES) {
      const v = gratitudeOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('gratitudeOf 返回副本，未知给 null', () => {
    const v = gratitudeOf('huolang')!
    v.text = '污染'
    expect(gratitudeOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gratitudeOf(bad)).toBeNull()
      expect(gratitudeLine(bad)).toBe('')
      expect(gratitudeLevel(bad)).toBe(0)
      expect(isGrateful(bad)).toBe(false)
    }
  })

  it('gratitudeIds 覆盖全部', () => {
    expect(gratitudeIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('gratitudeLevel / isGrateful 一致', () => {
    for (const p of NPC_PROFILES) expect(gratitudeLevel(p.id)).toBe(gratitudeOf(p.id)!.level)
    const hit = NPC_PROFILES.find((p) => gratitudeLevel(p.id) >= 6)!
    expect(isGrateful(hit.id)).toBe(true)
    expect(isGrateful('nope')).toBe(false)
  })

  it('gratitudeLine 含感激文字', () => {
    expect(gratitudeLine('huolang')).toContain(gratitudeOf('huolang')!.text)
  })
})
