import { describe, it, expect } from 'vitest'
import { GRATEFULHEARTS, gratefulHeartOf, gratefulHeartLine, gratefulHeartLevel, isGratefulHeart, gratefulHeartIds } from '../shared/social/npcGratefulHeart'

describe('NPC 感恩', () => {
  it('每人都有感恩记录', () => {
    for (const key of Object.keys(GRATEFULHEARTS)) {
      const v = gratefulHeartOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('gratefulHeartOf 返回副本，未知给 null', () => {
    const key = Object.keys(GRATEFULHEARTS)[0]
    const v = gratefulHeartOf(key)!
    v.text = '污染'
    expect(gratefulHeartOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gratefulHeartOf(bad)).toBeNull()
      expect(gratefulHeartLine(bad)).toBe('')
      expect(gratefulHeartLevel(bad)).toBe(0)
      expect(isGratefulHeart(bad)).toBe(false)
    }
  })

  it('gratefulHeartIds 与表键一致', () => {
    expect(gratefulHeartIds()).toEqual(Object.keys(GRATEFULHEARTS))
  })

  it('gratefulHeartLevel / isGratefulHeart 一致', () => {
    for (const key of Object.keys(GRATEFULHEARTS)) expect(gratefulHeartLevel(key)).toBe(gratefulHeartOf(key)!.level)
    const hit = Object.keys(GRATEFULHEARTS).find((k) => gratefulHeartLevel(k) >= 7)!
    expect(isGratefulHeart(hit)).toBe(true)
    expect(isGratefulHeart('nope')).toBe(false)
  })

  it('gratefulHeartLine 含文字', () => {
    const key = Object.keys(GRATEFULHEARTS)[0]
    expect(gratefulHeartLine(key)).toContain(gratefulHeartOf(key)!.text)
  })
})
