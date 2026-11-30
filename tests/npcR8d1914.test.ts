import { describe, it, expect } from 'vitest'
import { R8D1914, r8d1914Of, r8d1914Line, r8d1914Level, isR8D1914, r8d1914Ids } from '../shared/social/npcR8d1914'

describe('NPC 决绝怀', () => {
  it('每人都有决绝怀记录', () => {
    for (const key of Object.keys(R8D1914)) {
      const v = r8d1914Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1914Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1914)[0]
    const v = r8d1914Of(key)!
    v.text = '污染'
    expect(r8d1914Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1914Of(bad)).toBeNull()
      expect(r8d1914Line(bad)).toBe('')
      expect(r8d1914Level(bad)).toBe(0)
      expect(isR8D1914(bad)).toBe(false)
    }
  })

  it('r8d1914Ids 与表键一致', () => {
    expect(r8d1914Ids()).toEqual(Object.keys(R8D1914))
  })

  it('r8d1914Level / isR8D1914 一致', () => {
    for (const key of Object.keys(R8D1914)) expect(r8d1914Level(key)).toBe(r8d1914Of(key)!.level)
    const hit = Object.keys(R8D1914).find((k) => r8d1914Level(k) >= 4)!
    expect(isR8D1914(hit)).toBe(true)
    expect(isR8D1914('nope')).toBe(false)
  })

  it('r8d1914Line 含文字', () => {
    const key = Object.keys(R8D1914)[0]
    expect(r8d1914Line(key)).toContain(r8d1914Of(key)!.text)
  })
})
