import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SOCIAL_MOODS, socialMoodOf, socialMoodLine, moodDelta, isCheerful, socialMoodIds } from '../shared/social/npcSocialMood'

describe('NPC 社交心情', () => {
  it('每人都有社交心情', () => {
    for (const p of NPC_PROFILES) {
      const m = socialMoodOf(p.id)!
      expect(m.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(m.value)).toBe(true)
    }
  })

  it('socialMoodOf 返回副本，未知给 null', () => {
    const m = socialMoodOf('huolang')!
    m.text = '污染'
    expect(socialMoodOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(socialMoodOf(bad)).toBeNull()
      expect(socialMoodLine(bad)).toBe('')
      expect(moodDelta(bad, 10)).toBe(0)
      expect(isCheerful(bad)).toBe(false)
    }
  })

  it('socialMoodIds 覆盖全部', () => {
    expect(socialMoodIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('moodDelta 叠加好感变化后封顶 10', () => {
    expect(moodDelta('huolang', 5)).toBeGreaterThan(socialMoodOf('huolang')!.value)
    expect(moodDelta('huolang', 100)).toBe(10)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(moodDelta('huolang', bad)).toBe(socialMoodOf('huolang')!.value)
    }
  })

  it('isCheerful 只认正心情', () => {
    const cheerful = NPC_PROFILES.find((p) => socialMoodOf(p.id)!.value > 0)!
    expect(isCheerful(cheerful.id)).toBe(true)
    expect(isCheerful('nope')).toBe(false)
    expect(socialMoodLine('huolang').length).toBeGreaterThan(0)
  })
})
