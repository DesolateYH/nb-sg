import { describe, it, expect } from 'vitest'
import { R8D2526, r8d2526Of, r8d2526Line, r8d2526Level, isR8D2526, r8d2526Ids } from '../shared/social/npcR8d2526'

describe('NPC 踏实锐', () => {
  it('每人都有踏实锐记录', () => {
    for (const key of Object.keys(R8D2526)) {
      const v = r8d2526Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2526Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2526)[0]
    const v = r8d2526Of(key)!
    v.text = '污染'
    expect(r8d2526Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2526Of(bad)).toBeNull()
      expect(r8d2526Line(bad)).toBe('')
      expect(r8d2526Level(bad)).toBe(0)
      expect(isR8D2526(bad)).toBe(false)
    }
  })

  it('r8d2526Ids 与表键一致', () => {
    expect(r8d2526Ids()).toEqual(Object.keys(R8D2526))
  })

  it('r8d2526Level / isR8D2526 一致', () => {
    for (const key of Object.keys(R8D2526)) expect(r8d2526Level(key)).toBe(r8d2526Of(key)!.level)
    const hit = Object.keys(R8D2526).find((k) => r8d2526Level(k) >= 1)!
    expect(isR8D2526(hit)).toBe(true)
    expect(isR8D2526('nope')).toBe(false)
  })

  it('r8d2526Line 含文字', () => {
    const key = Object.keys(R8D2526)[0]
    expect(r8d2526Line(key)).toContain(r8d2526Of(key)!.text)
  })
})
