import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { VOWS, vowOf, vowLine, vowWeight, isSolemn, vowIds } from '../shared/dialogueview/dialogueFarewellVow'

describe('告别誓言', () => {
  it('每人都有告别誓言', () => {
    for (const p of NPC_PROFILES) {
      const v = vowOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.weight).toBeGreaterThanOrEqual(0)
    }
  })

  it('vowOf 返回副本，未知给 null', () => {
    const v = vowOf('huolang')!
    v.text = '污染'
    expect(vowOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vowOf(bad)).toBeNull()
      expect(vowLine(bad)).toBe('')
      expect(vowWeight(bad)).toBe(0)
      expect(isSolemn(bad)).toBe(false)
    }
  })

  it('vowIds 覆盖全部', () => {
    expect(vowIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('vowWeight / isSolemn 一致', () => {
    for (const p of NPC_PROFILES) expect(vowWeight(p.id)).toBe(vowOf(p.id)!.weight)
    const solemn = NPC_PROFILES.find((p) => vowWeight(p.id) >= 5)!
    expect(isSolemn(solemn.id)).toBe(true)
    expect(isSolemn('nope')).toBe(false)
  })

  it('vowLine 含誓言文字', () => {
    expect(vowLine('huolang')).toContain(vowOf('huolang')!.text)
  })
})
