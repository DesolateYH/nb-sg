import { describe, it, expect } from 'vitest'
import { R8D0590, r8d0590Of, r8d0590Line, r8d0590Level, isR8D0590, r8d0590Ids } from '../shared/social/npcR8d0590'

describe('NPC 守时神', () => {
  it('每人都有守时神记录', () => {
    for (const key of Object.keys(R8D0590)) {
      const v = r8d0590Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0590Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0590)[0]
    const v = r8d0590Of(key)!
    v.text = '污染'
    expect(r8d0590Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0590Of(bad)).toBeNull()
      expect(r8d0590Line(bad)).toBe('')
      expect(r8d0590Level(bad)).toBe(0)
      expect(isR8D0590(bad)).toBe(false)
    }
  })

  it('r8d0590Ids 与表键一致', () => {
    expect(r8d0590Ids()).toEqual(Object.keys(R8D0590))
  })

  it('r8d0590Level / isR8D0590 一致', () => {
    for (const key of Object.keys(R8D0590)) expect(r8d0590Level(key)).toBe(r8d0590Of(key)!.level)
    const hit = Object.keys(R8D0590).find((k) => r8d0590Level(k) >= 5)!
    expect(isR8D0590(hit)).toBe(true)
    expect(isR8D0590('nope')).toBe(false)
  })

  it('r8d0590Line 含文字', () => {
    const key = Object.keys(R8D0590)[0]
    expect(r8d0590Line(key)).toContain(r8d0590Of(key)!.text)
  })
})
