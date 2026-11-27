import { describe, it, expect } from 'vitest'
import { METICULOUSSES, meticulousOf, meticulousLine, meticulousLevel, isMeticulous, meticulousIds } from '../shared/social/npcMeticulous'

describe('NPC 一丝不苟', () => {
  it('每人都有一丝不苟记录', () => {
    for (const key of Object.keys(METICULOUSSES)) {
      const v = meticulousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('meticulousOf 返回副本，未知给 null', () => {
    const key = Object.keys(METICULOUSSES)[0]
    const v = meticulousOf(key)!
    v.text = '污染'
    expect(meticulousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(meticulousOf(bad)).toBeNull()
      expect(meticulousLine(bad)).toBe('')
      expect(meticulousLevel(bad)).toBe(0)
      expect(isMeticulous(bad)).toBe(false)
    }
  })

  it('meticulousIds 与表键一致', () => {
    expect(meticulousIds()).toEqual(Object.keys(METICULOUSSES))
  })

  it('meticulousLevel / isMeticulous 一致', () => {
    for (const key of Object.keys(METICULOUSSES)) expect(meticulousLevel(key)).toBe(meticulousOf(key)!.level)
    const hit = Object.keys(METICULOUSSES).find((k) => meticulousLevel(k) >= 6)!
    expect(isMeticulous(hit)).toBe(true)
    expect(isMeticulous('nope')).toBe(false)
  })

  it('meticulousLine 含文字', () => {
    const key = Object.keys(METICULOUSSES)[0]
    expect(meticulousLine(key)).toContain(meticulousOf(key)!.text)
  })
})
