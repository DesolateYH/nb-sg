import { describe, it, expect } from 'vitest'
import { R8D2898, r8d2898Of, r8d2898Line, r8d2898Level, isR8D2898, r8d2898Ids } from '../shared/social/npcR8d2898'

describe('NPC 毅力肃', () => {
  it('每人都有毅力肃记录', () => {
    for (const key of Object.keys(R8D2898)) {
      const v = r8d2898Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2898Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2898)[0]
    const v = r8d2898Of(key)!
    v.text = '污染'
    expect(r8d2898Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2898Of(bad)).toBeNull()
      expect(r8d2898Line(bad)).toBe('')
      expect(r8d2898Level(bad)).toBe(0)
      expect(isR8D2898(bad)).toBe(false)
    }
  })

  it('r8d2898Ids 与表键一致', () => {
    expect(r8d2898Ids()).toEqual(Object.keys(R8D2898))
  })

  it('r8d2898Level / isR8D2898 一致', () => {
    for (const key of Object.keys(R8D2898)) expect(r8d2898Level(key)).toBe(r8d2898Of(key)!.level)
    const hit = Object.keys(R8D2898).find((k) => r8d2898Level(k) >= 3)!
    expect(isR8D2898(hit)).toBe(true)
    expect(isR8D2898('nope')).toBe(false)
  })

  it('r8d2898Line 含文字', () => {
    const key = Object.keys(R8D2898)[0]
    expect(r8d2898Line(key)).toContain(r8d2898Of(key)!.text)
  })
})
