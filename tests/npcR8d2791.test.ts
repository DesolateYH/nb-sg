import { describe, it, expect } from 'vitest'
import { R8D2791, r8d2791Of, r8d2791Line, r8d2791Level, isR8D2791, r8d2791Ids } from '../shared/social/npcR8d2791'

describe('NPC 负责朗', () => {
  it('每人都有负责朗记录', () => {
    for (const key of Object.keys(R8D2791)) {
      const v = r8d2791Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2791Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2791)[0]
    const v = r8d2791Of(key)!
    v.text = '污染'
    expect(r8d2791Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2791Of(bad)).toBeNull()
      expect(r8d2791Line(bad)).toBe('')
      expect(r8d2791Level(bad)).toBe(0)
      expect(isR8D2791(bad)).toBe(false)
    }
  })

  it('r8d2791Ids 与表键一致', () => {
    expect(r8d2791Ids()).toEqual(Object.keys(R8D2791))
  })

  it('r8d2791Level / isR8D2791 一致', () => {
    for (const key of Object.keys(R8D2791)) expect(r8d2791Level(key)).toBe(r8d2791Of(key)!.level)
    const hit = Object.keys(R8D2791).find((k) => r8d2791Level(k) >= 1)!
    expect(isR8D2791(hit)).toBe(true)
    expect(isR8D2791('nope')).toBe(false)
  })

  it('r8d2791Line 含文字', () => {
    const key = Object.keys(R8D2791)[0]
    expect(r8d2791Line(key)).toContain(r8d2791Of(key)!.text)
  })
})
