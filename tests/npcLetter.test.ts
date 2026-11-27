import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { LETTERS, letterOf, letterLine, letterTone, isFormalLetter, letterIds } from '../shared/dialogueview/npcLetter'

describe('NPC 书信往来', () => {
  it('每人都有书信', () => {
    for (const p of NPC_PROFILES) {
      const l = letterOf(p.id)!
      expect(l.text.length).toBeGreaterThan(0)
      expect(l.tone.length).toBeGreaterThan(0)
    }
  })

  it('letterOf 返回副本，未知给 null', () => {
    const l = letterOf('huolang')!
    l.text = '污染'
    expect(letterOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(letterOf(bad)).toBeNull()
      expect(letterLine(bad)).toBe('')
      expect(letterTone(bad)).toBe('')
      expect(isFormalLetter(bad)).toBe(false)
    }
  })

  it('letterIds 覆盖全部', () => {
    expect(letterIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('letterTone / isFormalLetter 一致', () => {
    for (const p of NPC_PROFILES) expect(letterTone(p.id)).toBe(letterOf(p.id)!.tone)
    const formal = NPC_PROFILES.find((p) => letterTone(p.id) === 'formal')!
    expect(isFormalLetter(formal.id)).toBe(true)
    expect(isFormalLetter('nope')).toBe(false)
  })

  it('letterLine 含书信文字', () => {
    expect(letterLine('huolang')).toContain(letterOf('huolang')!.text)
  })
})
