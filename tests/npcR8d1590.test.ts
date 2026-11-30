import { describe, it, expect } from 'vitest'
import { R8D1590, r8d1590Of, r8d1590Line, r8d1590Level, isR8D1590, r8d1590Ids } from '../shared/social/npcR8d1590'

describe('NPC 守时见', () => {
  it('每人都有守时见记录', () => {
    for (const key of Object.keys(R8D1590)) {
      const v = r8d1590Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1590Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1590)[0]
    const v = r8d1590Of(key)!
    v.text = '污染'
    expect(r8d1590Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1590Of(bad)).toBeNull()
      expect(r8d1590Line(bad)).toBe('')
      expect(r8d1590Level(bad)).toBe(0)
      expect(isR8D1590(bad)).toBe(false)
    }
  })

  it('r8d1590Ids 与表键一致', () => {
    expect(r8d1590Ids()).toEqual(Object.keys(R8D1590))
  })

  it('r8d1590Level / isR8D1590 一致', () => {
    for (const key of Object.keys(R8D1590)) expect(r8d1590Level(key)).toBe(r8d1590Of(key)!.level)
    const hit = Object.keys(R8D1590).find((k) => r8d1590Level(k) >= 5)!
    expect(isR8D1590(hit)).toBe(true)
    expect(isR8D1590('nope')).toBe(false)
  })

  it('r8d1590Line 含文字', () => {
    const key = Object.keys(R8D1590)[0]
    expect(r8d1590Line(key)).toContain(r8d1590Of(key)!.text)
  })
})
