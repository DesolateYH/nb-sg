import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SEASONS } from '../shared/behavior/seasonMigration'
import {
  CARAVANS, caravanOf, caravanLine, caravanCount, isInCaravan, caravanNames,
} from '../shared/worldnpc/npcCaravan'

describe('NPC 商队随行', () => {
  it('每季都有随行同伴名单', () => {
    for (const s of SEASONS) {
      const list = CARAVANS[s.id]
      expect(list.length).toBeGreaterThan(0)
      for (const id of list) expect(NPC_PROFILES.map((p) => p.id)).toContain(id)
    }
  })

  it('caravanOf 按季节取副本，未知给空', () => {
    for (const s of SEASONS) {
      const list = caravanOf(s.id)
      expect(list).toEqual(CARAVANS[s.id])
      list.push('污染')
      expect(caravanOf(s.id)).not.toContain('污染')
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(caravanOf(bad)).toEqual([])
      expect(caravanLine(bad)).toBe('')
      expect(caravanCount(bad)).toBe(0)
      expect(isInCaravan(bad, 'huolang')).toBe(false)
      expect(caravanNames(bad)).toEqual([])
    }
  })

  it('isInCaravan 只认同队 NPC', () => {
    const s = SEASONS[0].id
    expect(isInCaravan(s, CARAVANS[s][0])).toBe(true)
    expect(isInCaravan(s, 'nope')).toBe(false)
  })

  it('caravanCount 与名单长度一致', () => {
    for (const s of SEASONS) expect(caravanCount(s.id)).toBe(CARAVANS[s.id].length)
  })

  it('caravanNames 与 caravanLine 非空', () => {
    const s = SEASONS[0].id
    expect(caravanNames(s).length).toBe(CARAVANS[s].length)
    expect(caravanLine(s).length).toBeGreaterThan(0)
  })
})
