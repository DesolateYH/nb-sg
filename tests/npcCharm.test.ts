import { describe, it, expect } from 'vitest'
import { CHARMS, charmOf, charmLine, charmLevel, isCharming, charmIds } from '../shared/social/npcCharm'

describe('NPC 魅力', () => {
  it('每人都有魅力记录', () => {
    for (const key of Object.keys(CHARMS)) {
      const v = charmOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('charmOf 返回副本，未知给 null', () => {
    const key = Object.keys(CHARMS)[0]
    const v = charmOf(key)!
    v.text = '污染'
    expect(charmOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(charmOf(bad)).toBeNull()
      expect(charmLine(bad)).toBe('')
      expect(charmLevel(bad)).toBe(0)
      expect(isCharming(bad)).toBe(false)
    }
  })

  it('charmIds 与表键一致', () => {
    expect(charmIds()).toEqual(Object.keys(CHARMS))
  })

  it('charmLevel / isCharming 一致', () => {
    for (const key of Object.keys(CHARMS)) expect(charmLevel(key)).toBe(charmOf(key)!.level)
    const hit = Object.keys(CHARMS).find((k) => charmLevel(k) >= 7)!
    expect(isCharming(hit)).toBe(true)
    expect(isCharming('nope')).toBe(false)
  })

  it('charmLine 含文字', () => {
    const key = Object.keys(CHARMS)[0]
    expect(charmLine(key)).toContain(charmOf(key)!.text)
  })
})
