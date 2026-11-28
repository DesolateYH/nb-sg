import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PATIENCES, patienceOf, patienceLine, patienceLevel, isPatient, patienceIds } from '../shared/social/npcPatience'

describe('NPC 耐心', () => {
  it('每人都有耐心表现', () => {
    for (const p of NPC_PROFILES) {
      const v = patienceOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('patienceOf 返回副本，未知给 null', () => {
    const v = patienceOf('huolang')!
    v.text = '污染'
    expect(patienceOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(patienceOf(bad)).toBeNull()
      expect(patienceLine(bad)).toBe('')
      expect(patienceLevel(bad)).toBe(0)
      expect(isPatient(bad)).toBe(false)
    }
  })

  it('patienceIds 覆盖全部', () => {
    expect(patienceIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('patienceLevel / isPatient 一致', () => {
    for (const p of NPC_PROFILES) expect(patienceLevel(p.id)).toBe(patienceOf(p.id)!.level)
    const hit = NPC_PROFILES.find((p) => patienceLevel(p.id) >= 6)!
    expect(isPatient(hit.id)).toBe(true)
    expect(isPatient('nope')).toBe(false)
  })

  it('patienceLine 含耐心文字', () => {
    expect(patienceLine('huolang')).toContain(patienceOf('huolang')!.text)
  })
})
