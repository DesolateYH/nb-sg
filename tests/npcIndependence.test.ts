import { describe, it, expect } from 'vitest'
import { INDEPENDENCES, independenceOf, independenceLine, independenceLevel, isIndependentType, independenceIds } from '../shared/social/npcIndependence'

describe('NPC 独立', () => {
  it('每人都有独立记录', () => {
    for (const key of Object.keys(INDEPENDENCES)) {
      const v = independenceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('independenceOf 返回副本，未知给 null', () => {
    const key = Object.keys(INDEPENDENCES)[0]
    const v = independenceOf(key)!
    v.text = '污染'
    expect(independenceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(independenceOf(bad)).toBeNull()
      expect(independenceLine(bad)).toBe('')
      expect(independenceLevel(bad)).toBe(0)
      expect(isIndependentType(bad)).toBe(false)
    }
  })

  it('independenceIds 与表键一致', () => {
    expect(independenceIds()).toEqual(Object.keys(INDEPENDENCES))
  })

  it('independenceLevel / isIndependentType 一致', () => {
    for (const key of Object.keys(INDEPENDENCES)) expect(independenceLevel(key)).toBe(independenceOf(key)!.level)
    const hit = Object.keys(INDEPENDENCES).find((k) => independenceLevel(k) >= 7)!
    expect(isIndependentType(hit)).toBe(true)
    expect(isIndependentType('nope')).toBe(false)
  })

  it('independenceLine 含文字', () => {
    const key = Object.keys(INDEPENDENCES)[0]
    expect(independenceLine(key)).toContain(independenceOf(key)!.text)
  })
})
