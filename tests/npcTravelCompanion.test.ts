import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { COMPANIONS, companionOf, companionLine, companionBond, isCloseCompanion, companionIds } from '../shared/worldnpc/npcTravelCompanion'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 旅伴', () => {
  it('每人都有旅伴（可空），都是有效 NPC', () => {
    for (const id of ids) {
      expect(Object.prototype.hasOwnProperty.call(COMPANIONS, id)).toBe(true)
      for (const c of COMPANIONS[id]) expect(ids).toContain(c)
    }
  })

  it('companionOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(companionOf(bad)).toEqual([])
      expect(companionLine(bad)).toBe('')
      expect(companionBond(bad, ids[0])).toBe(0)
      expect(isCloseCompanion(bad, ids[0])).toBe(false)
    }
    const list = companionOf('huolang')
    list.push('污染')
    expect(companionOf('huolang')).not.toContain('污染')
  })

  it('companionIds 覆盖全部', () => {
    expect(companionIds()).toEqual(ids)
  })

  it('companionBond 只认真实旅伴', () => {
    const c = COMPANIONS.huolang[0]
    expect(companionBond('huolang', c)).toBeGreaterThan(0)
    expect(companionBond('huolang', 'nope')).toBe(0)
    expect(companionBond('huolang', 42)).toBe(0)
  })

  it('isCloseCompanion / companionLine 守门', () => {
    const c = COMPANIONS.huolang[0]
    expect(isCloseCompanion('huolang', c)).toBe(companionBond('huolang', c) >= 5)
    expect(isCloseCompanion('huolang', 'nope')).toBe(false)
    expect(companionLine('huolang').length).toBeGreaterThan(0)
  })
})
