import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FOCUS, focusOf, focusLine, focusWeight, isFocused, focusIds } from '../shared/dialogueview/npcDialogueFocus'

describe('对话焦点', () => {
  it('每人都有焦点权重', () => {
    for (const p of NPC_PROFILES) {
      const f = focusOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.weight).toBeGreaterThan(0)
    }
  })

  it('focusOf 返回副本，未知给 null', () => {
    const f = focusOf('huolang')!
    f.text = '污染'
    expect(focusOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(focusOf(bad)).toBeNull()
      expect(focusLine(bad)).toBe('')
      expect(focusWeight(bad)).toBe(0)
      expect(isFocused(bad)).toBe(false)
    }
  })

  it('focusIds 覆盖全部', () => {
    expect(focusIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('focusWeight / isFocused 一致', () => {
    for (const p of NPC_PROFILES) expect(focusWeight(p.id)).toBe(focusOf(p.id)!.weight)
    const focused = NPC_PROFILES.find((p) => focusWeight(p.id) >= 7)!
    expect(isFocused(focused.id)).toBe(true)
    expect(isFocused('nope')).toBe(false)
  })

  it('focusLine 含文字', () => {
    expect(focusLine('huolang')).toContain(focusOf('huolang')!.text)
  })
})
