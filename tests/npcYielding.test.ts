import { describe, it, expect } from 'vitest'
import { YIELDINGS, yieldingOf, yieldingLine, yieldingLevel, isYielding, yieldingIds } from '../shared/social/npcYielding'

describe('NPC 屈服', () => {
  it('每人都有屈服记录', () => {
    for (const key of Object.keys(YIELDINGS)) {
      const v = yieldingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('yieldingOf 返回副本，未知给 null', () => {
    const key = Object.keys(YIELDINGS)[0]
    const v = yieldingOf(key)!
    v.text = '污染'
    expect(yieldingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(yieldingOf(bad)).toBeNull()
      expect(yieldingLine(bad)).toBe('')
      expect(yieldingLevel(bad)).toBe(0)
      expect(isYielding(bad)).toBe(false)
    }
  })

  it('yieldingIds 与表键一致', () => {
    expect(yieldingIds()).toEqual(Object.keys(YIELDINGS))
  })

  it('yieldingLevel / isYielding 一致', () => {
    for (const key of Object.keys(YIELDINGS)) expect(yieldingLevel(key)).toBe(yieldingOf(key)!.level)
    const hit = Object.keys(YIELDINGS).find((k) => yieldingLevel(k) >= 6)!
    expect(isYielding(hit)).toBe(true)
    expect(isYielding('nope')).toBe(false)
  })

  it('yieldingLine 含文字', () => {
    const key = Object.keys(YIELDINGS)[0]
    expect(yieldingLine(key)).toContain(yieldingOf(key)!.text)
  })
})
