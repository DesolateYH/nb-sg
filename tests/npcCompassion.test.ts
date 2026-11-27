import { describe, it, expect } from 'vitest'
import { COMPASSIONS, compassionOf, compassionLine, compassionLevel, isCompassionate, compassionIds } from '../shared/social/npcCompassion'

describe('NPC 怜悯心', () => {
  it('每人都有怜悯心记录', () => {
    for (const key of Object.keys(COMPASSIONS)) {
      const v = compassionOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('compassionOf 返回副本，未知给 null', () => {
    const key = Object.keys(COMPASSIONS)[0]
    const v = compassionOf(key)!
    v.text = '污染'
    expect(compassionOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(compassionOf(bad)).toBeNull()
      expect(compassionLine(bad)).toBe('')
      expect(compassionLevel(bad)).toBe(0)
      expect(isCompassionate(bad)).toBe(false)
    }
  })

  it('compassionIds 与表键一致', () => {
    expect(compassionIds()).toEqual(Object.keys(COMPASSIONS))
  })

  it('compassionLevel / isCompassionate 一致', () => {
    for (const key of Object.keys(COMPASSIONS)) expect(compassionLevel(key)).toBe(compassionOf(key)!.level)
    const hit = Object.keys(COMPASSIONS).find((k) => compassionLevel(k) >= 7)!
    expect(isCompassionate(hit)).toBe(true)
    expect(isCompassionate('nope')).toBe(false)
  })

  it('compassionLine 含文字', () => {
    const key = Object.keys(COMPASSIONS)[0]
    expect(compassionLine(key)).toContain(compassionOf(key)!.text)
  })
})
