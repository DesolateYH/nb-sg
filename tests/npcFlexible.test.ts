import { describe, it, expect } from 'vitest'
import { FLEXIBLES, flexibleOf, flexibleLine, flexibleLevel, isFlexible, flexibleIds } from '../shared/social/npcFlexible'

describe('NPC 变通', () => {
  it('每人都有变通记录', () => {
    for (const key of Object.keys(FLEXIBLES)) {
      const v = flexibleOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('flexibleOf 返回副本，未知给 null', () => {
    const key = Object.keys(FLEXIBLES)[0]
    const v = flexibleOf(key)!
    v.text = '污染'
    expect(flexibleOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(flexibleOf(bad)).toBeNull()
      expect(flexibleLine(bad)).toBe('')
      expect(flexibleLevel(bad)).toBe(0)
      expect(isFlexible(bad)).toBe(false)
    }
  })

  it('flexibleIds 与表键一致', () => {
    expect(flexibleIds()).toEqual(Object.keys(FLEXIBLES))
  })

  it('flexibleLevel / isFlexible 一致', () => {
    for (const key of Object.keys(FLEXIBLES)) expect(flexibleLevel(key)).toBe(flexibleOf(key)!.level)
    const hit = Object.keys(FLEXIBLES).find((k) => flexibleLevel(k) >= 6)!
    expect(isFlexible(hit)).toBe(true)
    expect(isFlexible('nope')).toBe(false)
  })

  it('flexibleLine 含文字', () => {
    const key = Object.keys(FLEXIBLES)[0]
    expect(flexibleLine(key)).toContain(flexibleOf(key)!.text)
  })
})
