import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ZODIACS, zodiacOf, zodiacLine, zodiacElement, isSameZodiac, zodiacIds } from '../shared/social/npcZodiac'

describe('NPC 生肖', () => {
  it('每人都有生肖', () => {
    for (const p of NPC_PROFILES) {
      const z = zodiacOf(p.id)!
      expect(ZODIACS).toContain(z.name)
      expect(z.index).toBeGreaterThanOrEqual(0)
      expect(z.index).toBeLessThan(12)
    }
  })

  it('zodiacOf 由年龄稳定派生，未知给 null', () => {
    expect(zodiacOf('huolang')).toEqual(zodiacOf('huolang'))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(zodiacOf(bad)).toBeNull()
      expect(zodiacLine(bad)).toBe('')
      expect(zodiacElement(bad)).toBe('')
      expect(isSameZodiac(bad, 'huolang')).toBe(false)
    }
  })

  it('zodiacIds 覆盖全部', () => {
    expect(zodiacIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('zodiacElement 是五行之一', () => {
    const elements = ['木', '火', '土', '金', '水']
    for (const p of NPC_PROFILES) expect(elements).toContain(zodiacElement(p.id))
  })

  it('isSameZodiac 两序一致', () => {
    const a = NPC_PROFILES[0].id
    const b = NPC_PROFILES[1].id
    expect(isSameZodiac(a, b)).toBe(isSameZodiac(b, a))
    expect(isSameZodiac(a, 'nope')).toBe(false)
  })

  it('zodiacLine 含生肖名', () => {
    expect(zodiacLine('huolang')).toContain(zodiacOf('huolang')!.name)
  })
})
