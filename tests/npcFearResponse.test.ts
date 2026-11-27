import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FEARS, fearResponseOf, fearLine, fearLevel, isTerrified, fearIds } from '../shared/social/npcFearResponse'

describe('NPC 畏惧', () => {
  it('每人都有畏惧表现', () => {
    for (const p of NPC_PROFILES) {
      const f = fearResponseOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('fearResponseOf 返回副本，未知给 null', () => {
    const f = fearResponseOf('huolang')!
    f.text = '污染'
    expect(fearResponseOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fearResponseOf(bad)).toBeNull()
      expect(fearLine(bad)).toBe('')
      expect(fearLevel(bad)).toBe(0)
      expect(isTerrified(bad)).toBe(false)
    }
  })

  it('fearIds 覆盖全部', () => {
    expect(fearIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('fearLevel / isTerrified 一致', () => {
    for (const p of NPC_PROFILES) expect(fearLevel(p.id)).toBe(fearResponseOf(p.id)!.level)
    const terrified = NPC_PROFILES.find((p) => fearLevel(p.id) >= 7)!
    expect(isTerrified(terrified.id)).toBe(true)
    expect(isTerrified('nope')).toBe(false)
  })

  it('fearLine 含畏惧文字', () => {
    expect(fearLine('huolang')).toContain(fearResponseOf('huolang')!.text)
  })
})
