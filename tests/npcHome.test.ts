import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { HOMES, homeOf, homeLine, homeRegion, isHomeOf, homeIds } from '../shared/npc/npcHome'

describe('NPC 居所', () => {
  it('每人都有居所，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const h = homeOf(p.id)!
      expect(h.id.length).toBeGreaterThan(0)
      expect(h.desc.length).toBeGreaterThan(0)
      expect(h.region.length).toBeGreaterThan(0)
    }
  })

  it('homeOf 返回副本，未知给 null', () => {
    const h = homeOf('huolang')!
    h.desc = '污染'
    expect(homeOf('huolang')!.desc).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(homeOf(bad)).toBeNull()
      expect(homeLine(bad)).toBe('')
      expect(homeRegion(bad)).toBe('')
      expect(isHomeOf(bad, 'x')).toBe(false)
    }
  })

  it('homeRegion 与居所一致', () => {
    for (const p of NPC_PROFILES) expect(homeRegion(p.id)).toBe(homeOf(p.id)!.region)
  })

  it('homeIds 列全部居所 id，互不相同', () => {
    const ids = homeIds()
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain(homeOf('huolang')!.id)
  })

  it('isHomeOf / homeLine 守门', () => {
    const id = homeOf('huolang')!.id
    expect(isHomeOf('huolang', id)).toBe(true)
    expect(isHomeOf('huolang', 'nope')).toBe(false)
    expect(homeLine('huolang').length).toBeGreaterThan(0)
  })
})
