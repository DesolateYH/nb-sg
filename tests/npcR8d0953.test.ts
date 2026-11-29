import { describe, it, expect } from 'vitest'
import { R8D0953, r8d0953Of, r8d0953Line, r8d0953Level, isR8D0953, r8d0953Ids } from '../shared/social/npcR8d0953'

describe('NPC 刚直锋', () => {
  it('每人都有刚直锋记录', () => {
    for (const key of Object.keys(R8D0953)) {
      const v = r8d0953Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0953Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0953)[0]
    const v = r8d0953Of(key)!
    v.text = '污染'
    expect(r8d0953Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0953Of(bad)).toBeNull()
      expect(r8d0953Line(bad)).toBe('')
      expect(r8d0953Level(bad)).toBe(0)
      expect(isR8D0953(bad)).toBe(false)
    }
  })

  it('r8d0953Ids 与表键一致', () => {
    expect(r8d0953Ids()).toEqual(Object.keys(R8D0953))
  })

  it('r8d0953Level / isR8D0953 一致', () => {
    for (const key of Object.keys(R8D0953)) expect(r8d0953Level(key)).toBe(r8d0953Of(key)!.level)
    const hit = Object.keys(R8D0953).find((k) => r8d0953Level(k) >= 3)!
    expect(isR8D0953(hit)).toBe(true)
    expect(isR8D0953('nope')).toBe(false)
  })

  it('r8d0953Line 含文字', () => {
    const key = Object.keys(R8D0953)[0]
    expect(r8d0953Line(key)).toContain(r8d0953Of(key)!.text)
  })
})
