import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { TATTOOS, tattooOf, tattooLine, tattooMeaning, hasTattoo, tattooIds } from '../shared/npc/npcTattoo'

describe('NPC 刺青', () => {
  it('每人都有刺青记录（可空）', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(TATTOOS, p.id)).toBe(true)
      for (const t of TATTOOS[p.id]) expect(t.text.length).toBeGreaterThan(0)
    }
  })

  it('tattooOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tattooOf(bad)).toEqual([])
      expect(tattooLine(bad)).toBe('')
      expect(tattooMeaning(bad, 'x')).toBe('')
      expect(hasTattoo(bad, 'x')).toBe(false)
    }
    const list = tattooOf('huolang')
    expect(Array.isArray(list)).toBe(true)
  })

  it('tattooIds 覆盖全部', () => {
    expect(tattooIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('tattooMeaning 按 id 取', () => {
    const list = TATTOOS.tiejiang
    if (list.length) expect(tattooMeaning('tiejiang', list[0].id)).toBe(list[0].text)
    expect(tattooMeaning('nope', 'x')).toBe('')
    expect(tattooMeaning('tiejiang', 42)).toBe('')
  })

  it('hasTattoo / tattooLine 守门', () => {
    const list = TATTOOS.tiejiang
    if (list.length) {
      expect(hasTattoo('tiejiang', list[0].id)).toBe(true)
      expect(tattooLine('tiejiang')).toContain(list[0].text)
    }
    expect(hasTattoo('tiejiang', 'nope')).toBe(false)
  })
})
