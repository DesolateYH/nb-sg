import { describe, it, expect } from 'vitest'
import { R8D2590, r8d2590Of, r8d2590Line, r8d2590Level, isR8D2590, r8d2590Ids } from '../shared/social/npcR8d2590'

describe('NPC 守时锐', () => {
  it('每人都有守时锐记录', () => {
    for (const key of Object.keys(R8D2590)) {
      const v = r8d2590Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2590Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2590)[0]
    const v = r8d2590Of(key)!
    v.text = '污染'
    expect(r8d2590Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2590Of(bad)).toBeNull()
      expect(r8d2590Line(bad)).toBe('')
      expect(r8d2590Level(bad)).toBe(0)
      expect(isR8D2590(bad)).toBe(false)
    }
  })

  it('r8d2590Ids 与表键一致', () => {
    expect(r8d2590Ids()).toEqual(Object.keys(R8D2590))
  })

  it('r8d2590Level / isR8D2590 一致', () => {
    for (const key of Object.keys(R8D2590)) expect(r8d2590Level(key)).toBe(r8d2590Of(key)!.level)
    const hit = Object.keys(R8D2590).find((k) => r8d2590Level(k) >= 5)!
    expect(isR8D2590(hit)).toBe(true)
    expect(isR8D2590('nope')).toBe(false)
  })

  it('r8d2590Line 含文字', () => {
    const key = Object.keys(R8D2590)[0]
    expect(r8d2590Line(key)).toContain(r8d2590Of(key)!.text)
  })
})
