import { describe, it, expect } from 'vitest'
import { R8D2762, r8d2762Of, r8d2762Line, r8d2762Level, isR8D2762, r8d2762Ids } from '../shared/social/npcR8d2762'

describe('NPC 诙谐朗', () => {
  it('每人都有诙谐朗记录', () => {
    for (const key of Object.keys(R8D2762)) {
      const v = r8d2762Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2762Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2762)[0]
    const v = r8d2762Of(key)!
    v.text = '污染'
    expect(r8d2762Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2762Of(bad)).toBeNull()
      expect(r8d2762Line(bad)).toBe('')
      expect(r8d2762Level(bad)).toBe(0)
      expect(isR8D2762(bad)).toBe(false)
    }
  })

  it('r8d2762Ids 与表键一致', () => {
    expect(r8d2762Ids()).toEqual(Object.keys(R8D2762))
  })

  it('r8d2762Level / isR8D2762 一致', () => {
    for (const key of Object.keys(R8D2762)) expect(r8d2762Level(key)).toBe(r8d2762Of(key)!.level)
    const hit = Object.keys(R8D2762).find((k) => r8d2762Level(k) >= 2)!
    expect(isR8D2762(hit)).toBe(true)
    expect(isR8D2762('nope')).toBe(false)
  })

  it('r8d2762Line 含文字', () => {
    const key = Object.keys(R8D2762)[0]
    expect(r8d2762Line(key)).toContain(r8d2762Of(key)!.text)
  })
})
