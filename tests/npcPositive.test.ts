import { describe, it, expect } from 'vitest'
import { POSITIVES, positiveOf, positiveLine, positiveLevel, isPositive, positiveIds } from '../shared/social/npcPositive'

describe('NPC 积极', () => {
  it('每人都有积极记录', () => {
    for (const key of Object.keys(POSITIVES)) {
      const v = positiveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('positiveOf 返回副本，未知给 null', () => {
    const key = Object.keys(POSITIVES)[0]
    const v = positiveOf(key)!
    v.text = '污染'
    expect(positiveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(positiveOf(bad)).toBeNull()
      expect(positiveLine(bad)).toBe('')
      expect(positiveLevel(bad)).toBe(0)
      expect(isPositive(bad)).toBe(false)
    }
  })

  it('positiveIds 与表键一致', () => {
    expect(positiveIds()).toEqual(Object.keys(POSITIVES))
  })

  it('positiveLevel / isPositive 一致', () => {
    for (const key of Object.keys(POSITIVES)) expect(positiveLevel(key)).toBe(positiveOf(key)!.level)
    const hit = Object.keys(POSITIVES).find((k) => positiveLevel(k) >= 7)!
    expect(isPositive(hit)).toBe(true)
    expect(isPositive('nope')).toBe(false)
  })

  it('positiveLine 含文字', () => {
    const key = Object.keys(POSITIVES)[0]
    expect(positiveLine(key)).toContain(positiveOf(key)!.text)
  })
})
