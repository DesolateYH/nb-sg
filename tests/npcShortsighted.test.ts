import { describe, it, expect } from 'vitest'
import { SHORTSIGHTEDS, shortsightedOf, shortsightedLine, shortsightedLevel, isShortsighted, shortsightedIds } from '../shared/social/npcShortsighted'

describe('NPC 短视', () => {
  it('每人都有短视记录', () => {
    for (const key of Object.keys(SHORTSIGHTEDS)) {
      const v = shortsightedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('shortsightedOf 返回副本，未知给 null', () => {
    const key = Object.keys(SHORTSIGHTEDS)[0]
    const v = shortsightedOf(key)!
    v.text = '污染'
    expect(shortsightedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(shortsightedOf(bad)).toBeNull()
      expect(shortsightedLine(bad)).toBe('')
      expect(shortsightedLevel(bad)).toBe(0)
      expect(isShortsighted(bad)).toBe(false)
    }
  })

  it('shortsightedIds 与表键一致', () => {
    expect(shortsightedIds()).toEqual(Object.keys(SHORTSIGHTEDS))
  })

  it('shortsightedLevel / isShortsighted 一致', () => {
    for (const key of Object.keys(SHORTSIGHTEDS)) expect(shortsightedLevel(key)).toBe(shortsightedOf(key)!.level)
    const hit = Object.keys(SHORTSIGHTEDS).find((k) => shortsightedLevel(k) >= 6)!
    expect(isShortsighted(hit)).toBe(true)
    expect(isShortsighted('nope')).toBe(false)
  })

  it('shortsightedLine 含文字', () => {
    const key = Object.keys(SHORTSIGHTEDS)[0]
    expect(shortsightedLine(key)).toContain(shortsightedOf(key)!.text)
  })
})
