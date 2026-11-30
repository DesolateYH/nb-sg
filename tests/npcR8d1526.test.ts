import { describe, it, expect } from 'vitest'
import { R8D1526, r8d1526Of, r8d1526Line, r8d1526Level, isR8D1526, r8d1526Ids } from '../shared/social/npcR8d1526'

describe('NPC 踏实见', () => {
  it('每人都有踏实见记录', () => {
    for (const key of Object.keys(R8D1526)) {
      const v = r8d1526Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1526Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1526)[0]
    const v = r8d1526Of(key)!
    v.text = '污染'
    expect(r8d1526Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1526Of(bad)).toBeNull()
      expect(r8d1526Line(bad)).toBe('')
      expect(r8d1526Level(bad)).toBe(0)
      expect(isR8D1526(bad)).toBe(false)
    }
  })

  it('r8d1526Ids 与表键一致', () => {
    expect(r8d1526Ids()).toEqual(Object.keys(R8D1526))
  })

  it('r8d1526Level / isR8D1526 一致', () => {
    for (const key of Object.keys(R8D1526)) expect(r8d1526Level(key)).toBe(r8d1526Of(key)!.level)
    const hit = Object.keys(R8D1526).find((k) => r8d1526Level(k) >= 1)!
    expect(isR8D1526(hit)).toBe(true)
    expect(isR8D1526('nope')).toBe(false)
  })

  it('r8d1526Line 含文字', () => {
    const key = Object.keys(R8D1526)[0]
    expect(r8d1526Line(key)).toContain(r8d1526Of(key)!.text)
  })
})
