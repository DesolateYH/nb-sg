import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  HIDEOUTS, hideoutOf, hideoutLine, hideoutCount, isHideout, hideoutPlaces,
} from '../shared/worldnpc/npcHideout'

describe('NPC 藏身处', () => {
  it('每人都有藏身处，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const h = hideoutOf(p.id)!
      expect(h.place.length).toBeGreaterThan(0)
      expect(h.reason.length).toBeGreaterThan(0)
    }
  })

  it('hideoutOf 返回副本，未知给 null', () => {
    const h = hideoutOf('huolang')!
    h.place = '污染'
    expect(hideoutOf('huolang')!.place).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hideoutOf(bad)).toBeNull()
      expect(hideoutLine(bad)).toBe('')
      expect(hideoutCount(bad)).toBe(0)
      expect(isHideout(bad, 'x')).toBe(false)
    }
  })

  it('isHideout 只认某人的藏身处', () => {
    for (const p of NPC_PROFILES) expect(isHideout(p.id, hideoutOf(p.id)!.place)).toBe(true)
    expect(isHideout('huolang', 'nope')).toBe(false)
    expect(isHideout('huolang', 42)).toBe(false)
  })

  it('hideoutCount 为 1，hideoutLine 含地点', () => {
    for (const p of NPC_PROFILES) {
      expect(hideoutCount(p.id)).toBe(1)
      expect(hideoutLine(p.id)).toContain(hideoutOf(p.id)!.place)
    }
  })

  it('hideoutPlaces 列全部藏身地', () => {
    const places = hideoutPlaces()
    expect(places).toContain(hideoutOf('huolang')!.place)
    expect(new Set(places).size).toBe(places.length)
  })
})
