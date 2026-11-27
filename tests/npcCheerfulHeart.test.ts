import { describe, it, expect } from 'vitest'
import { CHEERFULHEARTS, cheerfulHeartOf, cheerfulHeartLine, cheerfulHeartLevel, isCheerfulHeart, cheerfulHeartIds } from '../shared/social/npcCheerfulHeart'

describe('NPC 欢欣', () => {
  it('每人都有欢欣记录', () => {
    for (const key of Object.keys(CHEERFULHEARTS)) {
      const v = cheerfulHeartOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cheerfulHeartOf 返回副本，未知给 null', () => {
    const key = Object.keys(CHEERFULHEARTS)[0]
    const v = cheerfulHeartOf(key)!
    v.text = '污染'
    expect(cheerfulHeartOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cheerfulHeartOf(bad)).toBeNull()
      expect(cheerfulHeartLine(bad)).toBe('')
      expect(cheerfulHeartLevel(bad)).toBe(0)
      expect(isCheerfulHeart(bad)).toBe(false)
    }
  })

  it('cheerfulHeartIds 与表键一致', () => {
    expect(cheerfulHeartIds()).toEqual(Object.keys(CHEERFULHEARTS))
  })

  it('cheerfulHeartLevel / isCheerfulHeart 一致', () => {
    for (const key of Object.keys(CHEERFULHEARTS)) expect(cheerfulHeartLevel(key)).toBe(cheerfulHeartOf(key)!.level)
    const hit = Object.keys(CHEERFULHEARTS).find((k) => cheerfulHeartLevel(k) >= 6)!
    expect(isCheerfulHeart(hit)).toBe(true)
    expect(isCheerfulHeart('nope')).toBe(false)
  })

  it('cheerfulHeartLine 含文字', () => {
    const key = Object.keys(CHEERFULHEARTS)[0]
    expect(cheerfulHeartLine(key)).toContain(cheerfulHeartOf(key)!.text)
  })
})
