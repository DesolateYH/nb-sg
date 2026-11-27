import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { STYLES, styleOf, styleLine, paceValue, isBrisk, styleIds } from '../shared/behavior/npcMovementStyle'

describe('NPC 行走风格', () => {
  it('每人都有行走风格', () => {
    for (const p of NPC_PROFILES) {
      const s = styleOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.pace).toBeGreaterThan(0)
    }
  })

  it('styleOf 返回副本，未知给 null', () => {
    const s = styleOf('huolang')!
    s.text = '污染'
    expect(styleOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(styleOf(bad)).toBeNull()
      expect(styleLine(bad)).toBe('')
      expect(paceValue(bad)).toBe(0)
      expect(isBrisk(bad)).toBe(false)
    }
  })

  it('styleIds 覆盖全部', () => {
    expect(styleIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('paceValue 与风格一致', () => {
    for (const p of NPC_PROFILES) expect(paceValue(p.id)).toBe(styleOf(p.id)!.pace)
  })

  it('isBrisk 只认快步，styleLine 含文字', () => {
    const brisk = NPC_PROFILES.find((p) => paceValue(p.id) >= 3)!
    expect(isBrisk(brisk.id)).toBe(true)
    expect(isBrisk('nope')).toBe(false)
    expect(styleLine('huolang')).toContain(styleOf('huolang')!.text)
  })
})
