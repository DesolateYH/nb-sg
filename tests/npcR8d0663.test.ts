import { describe, it, expect } from 'vitest'
import { R8D0663, r8d0663Of, r8d0663Line, r8d0663Level, isR8D0663, r8d0663Ids } from '../shared/social/npcR8d0663'

describe('NPC 风趣韵', () => {
  it('每人都有风趣韵记录', () => {
    for (const key of Object.keys(R8D0663)) {
      const v = r8d0663Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0663Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0663)[0]
    const v = r8d0663Of(key)!
    v.text = '污染'
    expect(r8d0663Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0663Of(bad)).toBeNull()
      expect(r8d0663Line(bad)).toBe('')
      expect(r8d0663Level(bad)).toBe(0)
      expect(isR8D0663(bad)).toBe(false)
    }
  })

  it('r8d0663Ids 与表键一致', () => {
    expect(r8d0663Ids()).toEqual(Object.keys(R8D0663))
  })

  it('r8d0663Level / isR8D0663 一致', () => {
    for (const key of Object.keys(R8D0663)) expect(r8d0663Level(key)).toBe(r8d0663Of(key)!.level)
    const hit = Object.keys(R8D0663).find((k) => r8d0663Level(k) >= 3)!
    expect(isR8D0663(hit)).toBe(true)
    expect(isR8D0663('nope')).toBe(false)
  })

  it('r8d0663Line 含文字', () => {
    const key = Object.keys(R8D0663)[0]
    expect(r8d0663Line(key)).toContain(r8d0663Of(key)!.text)
  })
})
