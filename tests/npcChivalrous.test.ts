import { describe, it, expect } from 'vitest'
import { CHIVALROUSSES, chivalrousOf, chivalrousLine, chivalrousLevel, isChivalrous, chivalrousIds } from '../shared/social/npcChivalrous'

describe('NPC 侠义', () => {
  it('每人都有侠义记录', () => {
    for (const key of Object.keys(CHIVALROUSSES)) {
      const v = chivalrousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('chivalrousOf 返回副本，未知给 null', () => {
    const key = Object.keys(CHIVALROUSSES)[0]
    const v = chivalrousOf(key)!
    v.text = '污染'
    expect(chivalrousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(chivalrousOf(bad)).toBeNull()
      expect(chivalrousLine(bad)).toBe('')
      expect(chivalrousLevel(bad)).toBe(0)
      expect(isChivalrous(bad)).toBe(false)
    }
  })

  it('chivalrousIds 与表键一致', () => {
    expect(chivalrousIds()).toEqual(Object.keys(CHIVALROUSSES))
  })

  it('chivalrousLevel / isChivalrous 一致', () => {
    for (const key of Object.keys(CHIVALROUSSES)) expect(chivalrousLevel(key)).toBe(chivalrousOf(key)!.level)
    const hit = Object.keys(CHIVALROUSSES).find((k) => chivalrousLevel(k) >= 7)!
    expect(isChivalrous(hit)).toBe(true)
    expect(isChivalrous('nope')).toBe(false)
  })

  it('chivalrousLine 含文字', () => {
    const key = Object.keys(CHIVALROUSSES)[0]
    expect(chivalrousLine(key)).toContain(chivalrousOf(key)!.text)
  })
})
