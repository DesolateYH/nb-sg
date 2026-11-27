import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GUILTS, guiltOf, guiltLine, guiltLevel, isGuilty, guiltIds } from '../shared/social/npcGuilt'

describe('NPC 愧疚', () => {
  it('每人都有愧疚表现', () => {
    for (const p of NPC_PROFILES) {
      const v = guiltOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('guiltOf 返回副本，未知给 null', () => {
    const v = guiltOf('huolang')!
    v.text = '污染'
    expect(guiltOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(guiltOf(bad)).toBeNull()
      expect(guiltLine(bad)).toBe('')
      expect(guiltLevel(bad)).toBe(0)
      expect(isGuilty(bad)).toBe(false)
    }
  })

  it('guiltIds 覆盖全部', () => {
    expect(guiltIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('guiltLevel / isGuilty 一致', () => {
    for (const p of NPC_PROFILES) expect(guiltLevel(p.id)).toBe(guiltOf(p.id)!.level)
    const hit = NPC_PROFILES.find((p) => guiltLevel(p.id) >= 6)!
    expect(isGuilty(hit.id)).toBe(true)
    expect(isGuilty('nope')).toBe(false)
  })

  it('guiltLine 含愧疚文字', () => {
    expect(guiltLine('huolang')).toContain(guiltOf('huolang')!.text)
  })
})
