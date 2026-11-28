import { describe, it, expect } from 'vitest'
import { BENEVOLENTMINDS, benevolentMindOf, benevolentMindLine, benevolentMindLevel, isBenevolentMind, benevolentMindIds } from '../shared/social/npcBenevolentMind'

describe('NPC 仁心', () => {
  it('每人都有仁心记录', () => {
    for (const key of Object.keys(BENEVOLENTMINDS)) {
      const v = benevolentMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('benevolentMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(BENEVOLENTMINDS)[0]
    const v = benevolentMindOf(key)!
    v.text = '污染'
    expect(benevolentMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(benevolentMindOf(bad)).toBeNull()
      expect(benevolentMindLine(bad)).toBe('')
      expect(benevolentMindLevel(bad)).toBe(0)
      expect(isBenevolentMind(bad)).toBe(false)
    }
  })

  it('benevolentMindIds 与表键一致', () => {
    expect(benevolentMindIds()).toEqual(Object.keys(BENEVOLENTMINDS))
  })

  it('benevolentMindLevel / isBenevolentMind 一致', () => {
    for (const key of Object.keys(BENEVOLENTMINDS)) expect(benevolentMindLevel(key)).toBe(benevolentMindOf(key)!.level)
    const hit = Object.keys(BENEVOLENTMINDS).find((k) => benevolentMindLevel(k) >= 7)!
    expect(isBenevolentMind(hit)).toBe(true)
    expect(isBenevolentMind('nope')).toBe(false)
  })

  it('benevolentMindLine 含文字', () => {
    const key = Object.keys(BENEVOLENTMINDS)[0]
    expect(benevolentMindLine(key)).toContain(benevolentMindOf(key)!.text)
  })
})
