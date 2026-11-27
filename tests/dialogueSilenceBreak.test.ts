import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BREAKS, breakOf, breakLine, breakChance, isAwkward, breakIds } from '../shared/dialogueview/dialogueSilenceBreak'

describe('打破沉默', () => {
  it('每人都有打破沉默的话', () => {
    for (const p of NPC_PROFILES) {
      const v = breakOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.chance).toBeGreaterThanOrEqual(0)
    }
  })

  it('breakOf 返回副本，未知给 null', () => {
    const v = breakOf('huolang')!
    v.text = '污染'
    expect(breakOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(breakOf(bad)).toBeNull()
      expect(breakLine(bad)).toBe('')
      expect(breakChance(bad)).toBe(0)
      expect(isAwkward(bad)).toBe(false)
    }
  })

  it('breakIds 覆盖全部', () => {
    expect(breakIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('breakChance / isAwkward 一致', () => {
    for (const p of NPC_PROFILES) expect(breakChance(p.id)).toBe(breakOf(p.id)!.chance)
    const awkward = NPC_PROFILES.find((p) => breakChance(p.id) <= 2)!
    expect(isAwkward(awkward.id)).toBe(true)
    expect(isAwkward('nope')).toBe(false)
  })

  it('breakLine 含打破沉默的文字', () => {
    expect(breakLine('huolang')).toContain(breakOf('huolang')!.text)
  })
})
