import { describe, it, expect } from 'vitest'
import { ANTIPATHIES, antipathyOf, antipathyLine, antipathyLevel, isAntipathetic, antipathyIds } from '../shared/social/npcAntipathy'

describe('NPC 反感', () => {
  it('每人都有反感记录', () => {
    for (const key of Object.keys(ANTIPATHIES)) {
      const v = antipathyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('antipathyOf 返回副本，未知给 null', () => {
    const key = Object.keys(ANTIPATHIES)[0]
    const v = antipathyOf(key)!
    v.text = '污染'
    expect(antipathyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(antipathyOf(bad)).toBeNull()
      expect(antipathyLine(bad)).toBe('')
      expect(antipathyLevel(bad)).toBe(0)
      expect(isAntipathetic(bad)).toBe(false)
    }
  })

  it('antipathyIds 与表键一致', () => {
    expect(antipathyIds()).toEqual(Object.keys(ANTIPATHIES))
  })

  it('antipathyLevel / isAntipathetic 一致', () => {
    for (const key of Object.keys(ANTIPATHIES)) expect(antipathyLevel(key)).toBe(antipathyOf(key)!.level)
    const hit = Object.keys(ANTIPATHIES).find((k) => antipathyLevel(k) >= 6)!
    expect(isAntipathetic(hit)).toBe(true)
    expect(isAntipathetic('nope')).toBe(false)
  })

  it('antipathyLine 含文字', () => {
    const key = Object.keys(ANTIPATHIES)[0]
    expect(antipathyLine(key)).toContain(antipathyOf(key)!.text)
  })
})
