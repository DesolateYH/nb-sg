import { describe, it, expect } from 'vitest'
import { DEVOTIONS, devotionOf, devotionLine, devotionLevel, isDevoted, devotionIds } from '../shared/social/npcDevotion'

describe('NPC 忠诚', () => {
  it('每人都有忠诚记录', () => {
    for (const key of Object.keys(DEVOTIONS)) {
      const v = devotionOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('devotionOf 返回副本，未知给 null', () => {
    const key = Object.keys(DEVOTIONS)[0]
    const v = devotionOf(key)!
    v.text = '污染'
    expect(devotionOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(devotionOf(bad)).toBeNull()
      expect(devotionLine(bad)).toBe('')
      expect(devotionLevel(bad)).toBe(0)
      expect(isDevoted(bad)).toBe(false)
    }
  })

  it('devotionIds 与表键一致', () => {
    expect(devotionIds()).toEqual(Object.keys(DEVOTIONS))
  })

  it('devotionLevel / isDevoted 一致', () => {
    for (const key of Object.keys(DEVOTIONS)) expect(devotionLevel(key)).toBe(devotionOf(key)!.level)
    const hit = Object.keys(DEVOTIONS).find((k) => devotionLevel(k) >= 7)!
    expect(isDevoted(hit)).toBe(true)
    expect(isDevoted('nope')).toBe(false)
  })

  it('devotionLine 含文字', () => {
    const key = Object.keys(DEVOTIONS)[0]
    expect(devotionLine(key)).toContain(devotionOf(key)!.text)
  })
})
