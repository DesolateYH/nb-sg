import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { HEIGHTS, heightOf, heightLine, heightBand, isTall, heightIds } from '../shared/npc/npcHeight'

describe('NPC 身高', () => {
  it('每人都有身高', () => {
    for (const p of NPC_PROFILES) {
      const h = heightOf(p.id)
      expect(Number.isInteger(h)).toBe(true)
      expect(h).toBeGreaterThan(0)
    }
  })

  it('heightOf 未知给 0', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(heightOf(bad)).toBe(0)
      expect(heightLine(bad)).toBe('')
      expect(heightBand(bad)).toBe('')
      expect(isTall(bad)).toBe(false)
    }
  })

  it('heightIds 覆盖全部', () => {
    expect(heightIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('heightBand 按身高分档', () => {
    for (const p of NPC_PROFILES) {
      expect(['short', 'mid', 'tall']).toContain(heightBand(p.id))
    }
  })

  it('isTall / heightLine 守门', () => {
    const tall = NPC_PROFILES.find((p) => heightOf(p.id) >= 175)!
    expect(isTall(tall.id)).toBe(true)
    expect(isTall('nope')).toBe(false)
    expect(heightLine('huolang')).toContain(String(heightOf('huolang')))
  })
})
