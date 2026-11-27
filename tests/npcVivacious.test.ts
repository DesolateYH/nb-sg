import { describe, it, expect } from 'vitest'
import { VIVACIOUSSES, vivaciousOf, vivaciousLine, vivaciousLevel, isVivacious, vivaciousIds } from '../shared/social/npcVivacious'

describe('NPC 活泼', () => {
  it('每人都有活泼记录', () => {
    for (const key of Object.keys(VIVACIOUSSES)) {
      const v = vivaciousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vivaciousOf 返回副本，未知给 null', () => {
    const key = Object.keys(VIVACIOUSSES)[0]
    const v = vivaciousOf(key)!
    v.text = '污染'
    expect(vivaciousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vivaciousOf(bad)).toBeNull()
      expect(vivaciousLine(bad)).toBe('')
      expect(vivaciousLevel(bad)).toBe(0)
      expect(isVivacious(bad)).toBe(false)
    }
  })

  it('vivaciousIds 与表键一致', () => {
    expect(vivaciousIds()).toEqual(Object.keys(VIVACIOUSSES))
  })

  it('vivaciousLevel / isVivacious 一致', () => {
    for (const key of Object.keys(VIVACIOUSSES)) expect(vivaciousLevel(key)).toBe(vivaciousOf(key)!.level)
    const hit = Object.keys(VIVACIOUSSES).find((k) => vivaciousLevel(k) >= 7)!
    expect(isVivacious(hit)).toBe(true)
    expect(isVivacious('nope')).toBe(false)
  })

  it('vivaciousLine 含文字', () => {
    const key = Object.keys(VIVACIOUSSES)[0]
    expect(vivaciousLine(key)).toContain(vivaciousOf(key)!.text)
  })
})
