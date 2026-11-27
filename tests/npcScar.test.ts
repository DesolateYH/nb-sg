import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SCARS, scarOf, scarLine, scarCount, hasScar, scarIds } from '../shared/npc/npcScar'

describe('NPC 伤疤', () => {
  it('每人都有伤疤记录（可空）', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(SCARS, p.id)).toBe(true)
      for (const s of SCARS[p.id]) expect(s.text.length).toBeGreaterThan(0)
    }
  })

  it('scarOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(scarOf(bad)).toEqual([])
      expect(scarLine(bad)).toBe('')
      expect(scarCount(bad)).toBe(0)
      expect(hasScar(bad, 'x')).toBe(false)
    }
    const list = scarOf('huolang')
    if (list.length) {
      list[0].text = '污染'
      expect(scarOf('huolang')[0].text).not.toBe('污染')
    }
  })

  it('scarIds 覆盖全部', () => {
    expect(scarIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('scarCount 与名录一致', () => {
    for (const p of NPC_PROFILES) expect(scarCount(p.id)).toBe(SCARS[p.id].length)
  })

  it('hasScar / scarLine 守门', () => {
    const list = SCARS.tiejiang
    if (list.length) {
      expect(hasScar('tiejiang', list[0].id)).toBe(true)
      expect(scarLine('tiejiang')).toContain(list[0].text)
    }
    expect(hasScar('tiejiang', 'nope')).toBe(false)
  })
})
