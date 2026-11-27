import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { WORDS, wordOf, wordLine, wordTone, isWarmWord, wordIds } from '../shared/social/npcGiftWord'

describe('赠礼说法', () => {
  it('每人都有赠礼说法', () => {
    for (const p of NPC_PROFILES) {
      const w = wordOf(p.id)!
      expect(w.text.length).toBeGreaterThan(0)
      expect(w.tone.length).toBeGreaterThan(0)
    }
  })

  it('wordOf 返回副本，未知给 null', () => {
    const w = wordOf('huolang')!
    w.text = '污染'
    expect(wordOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(wordOf(bad)).toBeNull()
      expect(wordLine(bad)).toBe('')
      expect(wordTone(bad)).toBe('')
      expect(isWarmWord(bad)).toBe(false)
    }
  })

  it('wordIds 覆盖全部', () => {
    expect(wordIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('wordTone / isWarmWord 一致', () => {
    for (const p of NPC_PROFILES) expect(wordTone(p.id)).toBe(wordOf(p.id)!.tone)
    const warm = NPC_PROFILES.find((p) => wordTone(p.id) === 'warm')!
    expect(isWarmWord(warm.id)).toBe(true)
    expect(isWarmWord('nope')).toBe(false)
  })

  it('wordLine 含说法文字', () => {
    expect(wordLine('huolang')).toContain(wordOf('huolang')!.text)
  })
})
