import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { OCCASIONS, occasionOf, occasionLine, occasionBonus, isCelebration, occasionIds } from '../shared/social/npcGiftOccasion'

describe('赠礼场合', () => {
  it('每人都有赠礼场合', () => {
    for (const p of NPC_PROFILES) {
      const o = occasionOf(p.id)!
      expect(o.text.length).toBeGreaterThan(0)
      expect(o.bonus).toBeGreaterThanOrEqual(0)
    }
  })

  it('occasionOf 返回副本，未知给 null', () => {
    const o = occasionOf('huolang')!
    o.text = '污染'
    expect(occasionOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(occasionOf(bad)).toBeNull()
      expect(occasionLine(bad)).toBe('')
      expect(occasionBonus(bad)).toBe(0)
      expect(isCelebration(bad)).toBe(false)
    }
  })

  it('occasionIds 覆盖全部', () => {
    expect(occasionIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('occasionBonus / isCelebration 一致', () => {
    for (const p of NPC_PROFILES) expect(occasionBonus(p.id)).toBe(occasionOf(p.id)!.bonus)
    const cel = NPC_PROFILES.find((p) => occasionBonus(p.id) >= 2)!
    expect(isCelebration(cel.id)).toBe(true)
    expect(isCelebration('nope')).toBe(false)
  })

  it('occasionLine 含场合文字', () => {
    expect(occasionLine('huolang')).toContain(occasionOf('huolang')!.text)
  })
})
