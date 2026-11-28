import { describe, it, expect } from 'vitest'
import { R8D0526, r8d0526Of, r8d0526Line, r8d0526Level, isR8D0526, r8d0526Ids } from '../shared/social/npcR8d0526'

describe('NPC 踏实神', () => {
  it('每人都有踏实神记录', () => {
    for (const key of Object.keys(R8D0526)) {
      const v = r8d0526Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0526Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0526)[0]
    const v = r8d0526Of(key)!
    v.text = '污染'
    expect(r8d0526Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0526Of(bad)).toBeNull()
      expect(r8d0526Line(bad)).toBe('')
      expect(r8d0526Level(bad)).toBe(0)
      expect(isR8D0526(bad)).toBe(false)
    }
  })

  it('r8d0526Ids 与表键一致', () => {
    expect(r8d0526Ids()).toEqual(Object.keys(R8D0526))
  })

  it('r8d0526Level / isR8D0526 一致', () => {
    for (const key of Object.keys(R8D0526)) expect(r8d0526Level(key)).toBe(r8d0526Of(key)!.level)
    const hit = Object.keys(R8D0526).find((k) => r8d0526Level(k) >= 1)!
    expect(isR8D0526(hit)).toBe(true)
    expect(isR8D0526('nope')).toBe(false)
  })

  it('r8d0526Line 含文字', () => {
    const key = Object.keys(R8D0526)[0]
    expect(r8d0526Line(key)).toContain(r8d0526Of(key)!.text)
  })
})
