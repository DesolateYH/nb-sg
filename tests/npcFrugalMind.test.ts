import { describe, it, expect } from 'vitest'
import { FRUGALMINDS, frugalMindOf, frugalMindLine, frugalMindLevel, isFrugalMind, frugalMindIds } from '../shared/social/npcFrugalMind'

describe('NPC 勤俭', () => {
  it('每人都有勤俭记录', () => {
    for (const key of Object.keys(FRUGALMINDS)) {
      const v = frugalMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('frugalMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(FRUGALMINDS)[0]
    const v = frugalMindOf(key)!
    v.text = '污染'
    expect(frugalMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(frugalMindOf(bad)).toBeNull()
      expect(frugalMindLine(bad)).toBe('')
      expect(frugalMindLevel(bad)).toBe(0)
      expect(isFrugalMind(bad)).toBe(false)
    }
  })

  it('frugalMindIds 与表键一致', () => {
    expect(frugalMindIds()).toEqual(Object.keys(FRUGALMINDS))
  })

  it('frugalMindLevel / isFrugalMind 一致', () => {
    for (const key of Object.keys(FRUGALMINDS)) expect(frugalMindLevel(key)).toBe(frugalMindOf(key)!.level)
    const hit = Object.keys(FRUGALMINDS).find((k) => frugalMindLevel(k) >= 7)!
    expect(isFrugalMind(hit)).toBe(true)
    expect(isFrugalMind('nope')).toBe(false)
  })

  it('frugalMindLine 含文字', () => {
    const key = Object.keys(FRUGALMINDS)[0]
    expect(frugalMindLine(key)).toContain(frugalMindOf(key)!.text)
  })
})
