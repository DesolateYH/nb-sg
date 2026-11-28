import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { EYE_COLORS, eyeColorOf, eyeLine, eyeCode, isDarkEyes, eyeIds } from '../shared/npc/npcEyeColor'

describe('NPC 眼色', () => {
  it('每人都有眼色', () => {
    for (const p of NPC_PROFILES) {
      const e = eyeColorOf(p.id)!
      expect(e.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(e.code)).toBe(true)
    }
  })

  it('eyeColorOf 返回副本，未知给 null', () => {
    const e = eyeColorOf('huolang')!
    e.text = '污染'
    expect(eyeColorOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(eyeColorOf(bad)).toBeNull()
      expect(eyeLine(bad)).toBe('')
      expect(eyeCode(bad)).toBe(0)
      expect(isDarkEyes(bad)).toBe(false)
    }
  })

  it('eyeIds 覆盖全部', () => {
    expect(eyeIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('eyeCode / isDarkEyes 一致', () => {
    for (const p of NPC_PROFILES) expect(eyeCode(p.id)).toBe(eyeColorOf(p.id)!.code)
    const dark = NPC_PROFILES.find((p) => eyeColorOf(p.id)!.dark)!
    expect(isDarkEyes(dark.id)).toBe(true)
    expect(isDarkEyes('nope')).toBe(false)
  })

  it('eyeLine 含眼色文字', () => {
    expect(eyeLine('huolang')).toContain(eyeColorOf('huolang')!.text)
  })
})
