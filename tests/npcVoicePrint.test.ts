import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PRINTS, printOf, printLine, pitchOf, isDeepVoice, printIds } from '../shared/npc/npcVoicePrint'

describe('NPC 声纹', () => {
  it('每人都有声纹', () => {
    for (const p of NPC_PROFILES) {
      const v = printOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(v.pitch)).toBe(true)
    }
  })

  it('printOf 返回副本，未知给 null', () => {
    const v = printOf('huolang')!
    v.text = '污染'
    expect(printOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(printOf(bad)).toBeNull()
      expect(printLine(bad)).toBe('')
      expect(pitchOf(bad)).toBe(0)
      expect(isDeepVoice(bad)).toBe(false)
    }
  })

  it('printIds 覆盖全部', () => {
    expect(printIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('pitchOf / isDeepVoice 一致', () => {
    for (const p of NPC_PROFILES) expect(pitchOf(p.id)).toBe(printOf(p.id)!.pitch)
    const deep = NPC_PROFILES.find((p) => pitchOf(p.id) <= 2)!
    expect(isDeepVoice(deep.id)).toBe(true)
    expect(isDeepVoice('nope')).toBe(false)
  })

  it('printLine 含声纹文字', () => {
    expect(printLine('huolang')).toContain(printOf('huolang')!.text)
  })
})
