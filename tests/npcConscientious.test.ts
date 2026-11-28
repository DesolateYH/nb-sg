import { describe, it, expect } from 'vitest'
import { CONSCIENTIOUSSES, conscientiousOf, conscientiousLine, conscientiousLevel, isConscientious, conscientiousIds } from '../shared/social/npcConscientious'

describe('NPC 良心', () => {
  it('每人都有良心记录', () => {
    for (const key of Object.keys(CONSCIENTIOUSSES)) {
      const v = conscientiousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('conscientiousOf 返回副本，未知给 null', () => {
    const key = Object.keys(CONSCIENTIOUSSES)[0]
    const v = conscientiousOf(key)!
    v.text = '污染'
    expect(conscientiousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(conscientiousOf(bad)).toBeNull()
      expect(conscientiousLine(bad)).toBe('')
      expect(conscientiousLevel(bad)).toBe(0)
      expect(isConscientious(bad)).toBe(false)
    }
  })

  it('conscientiousIds 与表键一致', () => {
    expect(conscientiousIds()).toEqual(Object.keys(CONSCIENTIOUSSES))
  })

  it('conscientiousLevel / isConscientious 一致', () => {
    for (const key of Object.keys(CONSCIENTIOUSSES)) expect(conscientiousLevel(key)).toBe(conscientiousOf(key)!.level)
    const hit = Object.keys(CONSCIENTIOUSSES).find((k) => conscientiousLevel(k) >= 7)!
    expect(isConscientious(hit)).toBe(true)
    expect(isConscientious('nope')).toBe(false)
  })

  it('conscientiousLine 含文字', () => {
    const key = Object.keys(CONSCIENTIOUSSES)[0]
    expect(conscientiousLine(key)).toContain(conscientiousOf(key)!.text)
  })
})
