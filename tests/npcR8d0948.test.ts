import { describe, it, expect } from 'vitest'
import { R8D0948, r8d0948Of, r8d0948Line, r8d0948Level, isR8D0948, r8d0948Ids } from '../shared/social/npcR8d0948'

describe('NPC 老练锋', () => {
  it('每人都有老练锋记录', () => {
    for (const key of Object.keys(R8D0948)) {
      const v = r8d0948Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0948Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0948)[0]
    const v = r8d0948Of(key)!
    v.text = '污染'
    expect(r8d0948Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0948Of(bad)).toBeNull()
      expect(r8d0948Line(bad)).toBe('')
      expect(r8d0948Level(bad)).toBe(0)
      expect(isR8D0948(bad)).toBe(false)
    }
  })

  it('r8d0948Ids 与表键一致', () => {
    expect(r8d0948Ids()).toEqual(Object.keys(R8D0948))
  })

  it('r8d0948Level / isR8D0948 一致', () => {
    for (const key of Object.keys(R8D0948)) expect(r8d0948Level(key)).toBe(r8d0948Of(key)!.level)
    const hit = Object.keys(R8D0948).find((k) => r8d0948Level(k) >= 3)!
    expect(isR8D0948(hit)).toBe(true)
    expect(isR8D0948('nope')).toBe(false)
  })

  it('r8d0948Line 含文字', () => {
    const key = Object.keys(R8D0948)[0]
    expect(r8d0948Line(key)).toContain(r8d0948Of(key)!.text)
  })
})
