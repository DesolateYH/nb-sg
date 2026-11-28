import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SPACINGS, spacingOf, spacingLine, spacingValue, isTight, spacingIds } from '../shared/dialogueview/npcDialogueSpacing'

describe('对话间距', () => {
  it('每人都有间距', () => {
    for (const p of NPC_PROFILES) {
      const s = spacingOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.value).toBeGreaterThan(0)
    }
  })

  it('spacingOf 返回副本，未知给 null', () => {
    const s = spacingOf('huolang')!
    s.text = '污染'
    expect(spacingOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(spacingOf(bad)).toBeNull()
      expect(spacingLine(bad)).toBe('')
      expect(spacingValue(bad)).toBe(0)
      expect(isTight(bad)).toBe(false)
    }
  })

  it('spacingIds 覆盖全部', () => {
    expect(spacingIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('spacingValue / isTight 一致', () => {
    for (const p of NPC_PROFILES) expect(spacingValue(p.id)).toBe(spacingOf(p.id)!.value)
    const tight = NPC_PROFILES.find((p) => spacingValue(p.id) <= 12)!
    expect(isTight(tight.id)).toBe(true)
    expect(isTight('nope')).toBe(false)
  })

  it('spacingLine 含文字', () => {
    expect(spacingLine('huolang')).toContain(spacingOf('huolang')!.text)
  })
})
