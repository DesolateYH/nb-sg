import { describe, it, expect } from 'vitest'
import { RESOURCEFULMINDS, resourcefulMindOf, resourcefulMindLine, resourcefulMindLevel, isResourcefulMind, resourcefulMindIds } from '../shared/social/npcResourcefulMind'

describe('NPC 足智多谋', () => {
  it('每人都有足智多谋记录', () => {
    for (const key of Object.keys(RESOURCEFULMINDS)) {
      const v = resourcefulMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('resourcefulMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESOURCEFULMINDS)[0]
    const v = resourcefulMindOf(key)!
    v.text = '污染'
    expect(resourcefulMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(resourcefulMindOf(bad)).toBeNull()
      expect(resourcefulMindLine(bad)).toBe('')
      expect(resourcefulMindLevel(bad)).toBe(0)
      expect(isResourcefulMind(bad)).toBe(false)
    }
  })

  it('resourcefulMindIds 与表键一致', () => {
    expect(resourcefulMindIds()).toEqual(Object.keys(RESOURCEFULMINDS))
  })

  it('resourcefulMindLevel / isResourcefulMind 一致', () => {
    for (const key of Object.keys(RESOURCEFULMINDS)) expect(resourcefulMindLevel(key)).toBe(resourcefulMindOf(key)!.level)
    const hit = Object.keys(RESOURCEFULMINDS).find((k) => resourcefulMindLevel(k) >= 7)!
    expect(isResourcefulMind(hit)).toBe(true)
    expect(isResourcefulMind('nope')).toBe(false)
  })

  it('resourcefulMindLine 含文字', () => {
    const key = Object.keys(RESOURCEFULMINDS)[0]
    expect(resourcefulMindLine(key)).toContain(resourcefulMindOf(key)!.text)
  })
})
