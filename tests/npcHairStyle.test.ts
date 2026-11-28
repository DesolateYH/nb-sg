import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { HAIRSTYLES, hairstyleOf, hairstyleLine, hairLength, isLongHair, hairstyleIds } from '../shared/npc/npcHairStyle'

describe('NPC 发式', () => {
  it('每人都有发式', () => {
    for (const p of NPC_PROFILES) {
      const h = hairstyleOf(p.id)!
      expect(h.text.length).toBeGreaterThan(0)
      expect(h.length).toBeGreaterThanOrEqual(0)
    }
  })

  it('hairstyleOf 返回副本，未知给 null', () => {
    const h = hairstyleOf('huolang')!
    h.text = '污染'
    expect(hairstyleOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hairstyleOf(bad)).toBeNull()
      expect(hairstyleLine(bad)).toBe('')
      expect(hairLength(bad)).toBe(0)
      expect(isLongHair(bad)).toBe(false)
    }
  })

  it('hairstyleIds 覆盖全部', () => {
    expect(hairstyleIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('hairLength / isLongHair 一致', () => {
    for (const p of NPC_PROFILES) expect(hairLength(p.id)).toBe(hairstyleOf(p.id)!.length)
    const long = NPC_PROFILES.find((p) => hairLength(p.id) >= 2)!
    expect(isLongHair(long.id)).toBe(true)
    expect(isLongHair('nope')).toBe(false)
  })

  it('hairstyleLine 含发式文字', () => {
    expect(hairstyleLine('huolang')).toContain(hairstyleOf('huolang')!.text)
  })
})
