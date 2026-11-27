import { describe, it, expect } from 'vitest'
import { INDIFFERENCES, indifferenceOf, indifferenceLine, indifferenceLevel, isIndifferent, indifferenceIds } from '../shared/social/npcIndifference'

describe('NPC 冷漠', () => {
  it('每人都有冷漠记录', () => {
    for (const key of Object.keys(INDIFFERENCES)) {
      const v = indifferenceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('indifferenceOf 返回副本，未知给 null', () => {
    const key = Object.keys(INDIFFERENCES)[0]
    const v = indifferenceOf(key)!
    v.text = '污染'
    expect(indifferenceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(indifferenceOf(bad)).toBeNull()
      expect(indifferenceLine(bad)).toBe('')
      expect(indifferenceLevel(bad)).toBe(0)
      expect(isIndifferent(bad)).toBe(false)
    }
  })

  it('indifferenceIds 与表键一致', () => {
    expect(indifferenceIds()).toEqual(Object.keys(INDIFFERENCES))
  })

  it('indifferenceLevel / isIndifferent 一致', () => {
    for (const key of Object.keys(INDIFFERENCES)) expect(indifferenceLevel(key)).toBe(indifferenceOf(key)!.level)
    const hit = Object.keys(INDIFFERENCES).find((k) => indifferenceLevel(k) >= 7)!
    expect(isIndifferent(hit)).toBe(true)
    expect(isIndifferent('nope')).toBe(false)
  })

  it('indifferenceLine 含文字', () => {
    const key = Object.keys(INDIFFERENCES)[0]
    expect(indifferenceLine(key)).toContain(indifferenceOf(key)!.text)
  })
})
