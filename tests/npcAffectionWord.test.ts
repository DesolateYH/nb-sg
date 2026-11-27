import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SUFFIXES, suffixOf, suffixLine, suffixWarmth, isWarmSuffix, suffixIds } from '../shared/social/npcAffectionWord'

describe('称呼后缀', () => {
  it('每人都有称呼后缀', () => {
    for (const p of NPC_PROFILES) {
      const s = suffixOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.warmth).toBeGreaterThanOrEqual(0)
    }
  })

  it('suffixOf 返回副本，未知给 null', () => {
    const s = suffixOf('huolang')!
    s.text = '污染'
    expect(suffixOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(suffixOf(bad)).toBeNull()
      expect(suffixLine(bad)).toBe('')
      expect(suffixWarmth(bad)).toBe(0)
      expect(isWarmSuffix(bad)).toBe(false)
    }
  })

  it('suffixIds 覆盖全部', () => {
    expect(suffixIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('suffixWarmth / isWarmSuffix 一致', () => {
    for (const p of NPC_PROFILES) expect(suffixWarmth(p.id)).toBe(suffixOf(p.id)!.warmth)
    const warm = NPC_PROFILES.find((p) => suffixWarmth(p.id) >= 5)!
    expect(isWarmSuffix(warm.id)).toBe(true)
    expect(isWarmSuffix('nope')).toBe(false)
  })

  it('suffixLine 含后缀文字', () => {
    expect(suffixLine('huolang')).toContain(suffixOf('huolang')!.text)
  })
})
