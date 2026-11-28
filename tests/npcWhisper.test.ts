import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { WHISPERS, whisperOf, whisperLine, whisperVolume, isQuiet, whisperIds } from '../shared/dialogueview/npcWhisper'

describe('NPC 耳语', () => {
  it('每人都有耳语', () => {
    for (const p of NPC_PROFILES) {
      const w = whisperOf(p.id)!
      expect(w.text.length).toBeGreaterThan(0)
      expect(w.volume).toBeGreaterThanOrEqual(0)
    }
  })

  it('whisperOf 返回副本，未知给 null', () => {
    const w = whisperOf('huolang')!
    w.text = '污染'
    expect(whisperOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(whisperOf(bad)).toBeNull()
      expect(whisperLine(bad)).toBe('')
      expect(whisperVolume(bad)).toBe(0)
      expect(isQuiet(bad)).toBe(false)
    }
  })

  it('whisperIds 覆盖全部', () => {
    expect(whisperIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('whisperVolume / isQuiet 一致', () => {
    for (const p of NPC_PROFILES) expect(whisperVolume(p.id)).toBe(whisperOf(p.id)!.volume)
    const quiet = NPC_PROFILES.find((p) => whisperVolume(p.id) <= 2)!
    expect(isQuiet(quiet.id)).toBe(true)
    expect(isQuiet('nope')).toBe(false)
  })

  it('whisperLine 含耳语文字', () => {
    expect(whisperLine('huolang')).toContain(whisperOf('huolang')!.text)
  })
})
