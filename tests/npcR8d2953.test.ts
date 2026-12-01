import { describe, it, expect } from 'vitest'
import { R8D2953, r8d2953Of, r8d2953Line, r8d2953Level, isR8D2953, r8d2953Ids } from '../shared/social/npcR8d2953'

describe('NPC 刚直穆', () => {
  it('每人都有刚直穆记录', () => {
    for (const key of Object.keys(R8D2953)) {
      const v = r8d2953Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2953Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2953)[0]
    const v = r8d2953Of(key)!
    v.text = '污染'
    expect(r8d2953Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2953Of(bad)).toBeNull()
      expect(r8d2953Line(bad)).toBe('')
      expect(r8d2953Level(bad)).toBe(0)
      expect(isR8D2953(bad)).toBe(false)
    }
  })

  it('r8d2953Ids 与表键一致', () => {
    expect(r8d2953Ids()).toEqual(Object.keys(R8D2953))
  })

  it('r8d2953Level / isR8D2953 一致', () => {
    for (const key of Object.keys(R8D2953)) expect(r8d2953Level(key)).toBe(r8d2953Of(key)!.level)
    const hit = Object.keys(R8D2953).find((k) => r8d2953Level(k) >= 3)!
    expect(isR8D2953(hit)).toBe(true)
    expect(isR8D2953('nope')).toBe(false)
  })

  it('r8d2953Line 含文字', () => {
    const key = Object.keys(R8D2953)[0]
    expect(r8d2953Line(key)).toContain(r8d2953Of(key)!.text)
  })
})
