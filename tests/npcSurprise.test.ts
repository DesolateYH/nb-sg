import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SURPRISES, surpriseOf, surpriseLine, surpriseLevel, isShocked, surpriseIds } from '../shared/social/npcSurprise'

describe('NPC 惊讶', () => {
  it('每人都有惊讶反应', () => {
    for (const p of NPC_PROFILES) {
      const s = surpriseOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('surpriseOf 返回副本，未知给 null', () => {
    const s = surpriseOf('huolang')!
    s.text = '污染'
    expect(surpriseOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(surpriseOf(bad)).toBeNull()
      expect(surpriseLine(bad)).toBe('')
      expect(surpriseLevel(bad)).toBe(0)
      expect(isShocked(bad)).toBe(false)
    }
  })

  it('surpriseIds 覆盖全部', () => {
    expect(surpriseIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('surpriseLevel / isShocked 一致', () => {
    for (const p of NPC_PROFILES) expect(surpriseLevel(p.id)).toBe(surpriseOf(p.id)!.level)
    const shocked = NPC_PROFILES.find((p) => surpriseLevel(p.id) >= 7)!
    expect(isShocked(shocked.id)).toBe(true)
    expect(isShocked('nope')).toBe(false)
  })

  it('surpriseLine 含反应文字', () => {
    expect(surpriseLine('huolang')).toContain(surpriseOf('huolang')!.text)
  })
})
