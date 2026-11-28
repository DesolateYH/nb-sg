import { describe, it, expect } from 'vitest'
import { COMPOSEDS, composedOf, composedLine, composedLevel, isComposed, composedIds } from '../shared/social/npcComposed'

describe('NPC 镇定', () => {
  it('每人都有镇定记录', () => {
    for (const key of Object.keys(COMPOSEDS)) {
      const v = composedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('composedOf 返回副本，未知给 null', () => {
    const key = Object.keys(COMPOSEDS)[0]
    const v = composedOf(key)!
    v.text = '污染'
    expect(composedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(composedOf(bad)).toBeNull()
      expect(composedLine(bad)).toBe('')
      expect(composedLevel(bad)).toBe(0)
      expect(isComposed(bad)).toBe(false)
    }
  })

  it('composedIds 与表键一致', () => {
    expect(composedIds()).toEqual(Object.keys(COMPOSEDS))
  })

  it('composedLevel / isComposed 一致', () => {
    for (const key of Object.keys(COMPOSEDS)) expect(composedLevel(key)).toBe(composedOf(key)!.level)
    const hit = Object.keys(COMPOSEDS).find((k) => composedLevel(k) >= 7)!
    expect(isComposed(hit)).toBe(true)
    expect(isComposed('nope')).toBe(false)
  })

  it('composedLine 含文字', () => {
    const key = Object.keys(COMPOSEDS)[0]
    expect(composedLine(key)).toContain(composedOf(key)!.text)
  })
})
