import { describe, it, expect } from 'vitest'
import { INDIFFERENTS, indifferentOf, indifferentLine, indifferentLevel, isIndifferentType, indifferentIds } from '../shared/social/npcIndifferent'

describe('NPC 漠然', () => {
  it('每人都有漠然记录', () => {
    for (const key of Object.keys(INDIFFERENTS)) {
      const v = indifferentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('indifferentOf 返回副本，未知给 null', () => {
    const key = Object.keys(INDIFFERENTS)[0]
    const v = indifferentOf(key)!
    v.text = '污染'
    expect(indifferentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(indifferentOf(bad)).toBeNull()
      expect(indifferentLine(bad)).toBe('')
      expect(indifferentLevel(bad)).toBe(0)
      expect(isIndifferentType(bad)).toBe(false)
    }
  })

  it('indifferentIds 与表键一致', () => {
    expect(indifferentIds()).toEqual(Object.keys(INDIFFERENTS))
  })

  it('indifferentLevel / isIndifferentType 一致', () => {
    for (const key of Object.keys(INDIFFERENTS)) expect(indifferentLevel(key)).toBe(indifferentOf(key)!.level)
    const hit = Object.keys(INDIFFERENTS).find((k) => indifferentLevel(k) >= 6)!
    expect(isIndifferentType(hit)).toBe(true)
    expect(isIndifferentType('nope')).toBe(false)
  })

  it('indifferentLine 含文字', () => {
    const key = Object.keys(INDIFFERENTS)[0]
    expect(indifferentLine(key)).toContain(indifferentOf(key)!.text)
  })
})
