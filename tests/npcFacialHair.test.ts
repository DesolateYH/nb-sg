import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FACIAL_HAIR, facialHairOf, facialHairLine, hairStyleScore, hasBeard, facialHairIds } from '../shared/npc/npcFacialHair'

describe('NPC 胡须', () => {
  it('每人都有胡须描述', () => {
    for (const p of NPC_PROFILES) {
      const f = facialHairOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.style).toBeGreaterThanOrEqual(0)
    }
  })

  it('facialHairOf 返回副本，未知给 null', () => {
    const f = facialHairOf('huolang')!
    f.text = '污染'
    expect(facialHairOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(facialHairOf(bad)).toBeNull()
      expect(facialHairLine(bad)).toBe('')
      expect(hairStyleScore(bad)).toBe(0)
      expect(hasBeard(bad)).toBe(false)
    }
  })

  it('facialHairIds 覆盖全部', () => {
    expect(facialHairIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('hairStyleScore / hasBeard 一致', () => {
    for (const p of NPC_PROFILES) expect(hairStyleScore(p.id)).toBe(facialHairOf(p.id)!.style)
    const bearded = NPC_PROFILES.find((p) => hairStyleScore(p.id) >= 2)!
    expect(hasBeard(bearded.id)).toBe(true)
    expect(hasBeard('nope')).toBe(false)
  })

  it('facialHairLine 含描述', () => {
    expect(facialHairLine('huolang')).toContain(facialHairOf('huolang')!.text)
  })
})
