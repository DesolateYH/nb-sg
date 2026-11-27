import { describe, it, expect } from 'vitest'
import { COMPOSEDMINDS, composedMindOf, composedMindLine, composedMindLevel, isComposedMind, composedMindIds } from '../shared/social/npcComposedMind'

describe('NPC 从容', () => {
  it('每人都有从容记录', () => {
    for (const key of Object.keys(COMPOSEDMINDS)) {
      const v = composedMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('composedMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(COMPOSEDMINDS)[0]
    const v = composedMindOf(key)!
    v.text = '污染'
    expect(composedMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(composedMindOf(bad)).toBeNull()
      expect(composedMindLine(bad)).toBe('')
      expect(composedMindLevel(bad)).toBe(0)
      expect(isComposedMind(bad)).toBe(false)
    }
  })

  it('composedMindIds 与表键一致', () => {
    expect(composedMindIds()).toEqual(Object.keys(COMPOSEDMINDS))
  })

  it('composedMindLevel / isComposedMind 一致', () => {
    for (const key of Object.keys(COMPOSEDMINDS)) expect(composedMindLevel(key)).toBe(composedMindOf(key)!.level)
    const hit = Object.keys(COMPOSEDMINDS).find((k) => composedMindLevel(k) >= 7)!
    expect(isComposedMind(hit)).toBe(true)
    expect(isComposedMind('nope')).toBe(false)
  })

  it('composedMindLine 含文字', () => {
    const key = Object.keys(COMPOSEDMINDS)[0]
    expect(composedMindLine(key)).toContain(composedMindOf(key)!.text)
  })
})
