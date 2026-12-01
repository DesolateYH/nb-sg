import { describe, it, expect } from 'vitest'
import { R8D2856, r8d2856Of, r8d2856Line, r8d2856Level, isR8D2856, r8d2856Ids } from '../shared/social/npcR8d2856'

describe('NPC 仁厚肃', () => {
  it('每人都有仁厚肃记录', () => {
    for (const key of Object.keys(R8D2856)) {
      const v = r8d2856Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2856Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2856)[0]
    const v = r8d2856Of(key)!
    v.text = '污染'
    expect(r8d2856Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2856Of(bad)).toBeNull()
      expect(r8d2856Line(bad)).toBe('')
      expect(r8d2856Level(bad)).toBe(0)
      expect(isR8D2856(bad)).toBe(false)
    }
  })

  it('r8d2856Ids 与表键一致', () => {
    expect(r8d2856Ids()).toEqual(Object.keys(R8D2856))
  })

  it('r8d2856Level / isR8D2856 一致', () => {
    for (const key of Object.keys(R8D2856)) expect(r8d2856Level(key)).toBe(r8d2856Of(key)!.level)
    const hit = Object.keys(R8D2856).find((k) => r8d2856Level(k) >= 1)!
    expect(isR8D2856(hit)).toBe(true)
    expect(isR8D2856('nope')).toBe(false)
  })

  it('r8d2856Line 含文字', () => {
    const key = Object.keys(R8D2856)[0]
    expect(r8d2856Line(key)).toContain(r8d2856Of(key)!.text)
  })
})
