import { describe, it, expect } from 'vitest'
import { R8D1951, r8d1951Of, r8d1951Line, r8d1951Level, isR8D1951, r8d1951Ids } from '../shared/social/npcR8d1951'

describe('NPC 正直怀', () => {
  it('每人都有正直怀记录', () => {
    for (const key of Object.keys(R8D1951)) {
      const v = r8d1951Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1951Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1951)[0]
    const v = r8d1951Of(key)!
    v.text = '污染'
    expect(r8d1951Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1951Of(bad)).toBeNull()
      expect(r8d1951Line(bad)).toBe('')
      expect(r8d1951Level(bad)).toBe(0)
      expect(isR8D1951(bad)).toBe(false)
    }
  })

  it('r8d1951Ids 与表键一致', () => {
    expect(r8d1951Ids()).toEqual(Object.keys(R8D1951))
  })

  it('r8d1951Level / isR8D1951 一致', () => {
    for (const key of Object.keys(R8D1951)) expect(r8d1951Level(key)).toBe(r8d1951Of(key)!.level)
    const hit = Object.keys(R8D1951).find((k) => r8d1951Level(k) >= 1)!
    expect(isR8D1951(hit)).toBe(true)
    expect(isR8D1951('nope')).toBe(false)
  })

  it('r8d1951Line 含文字', () => {
    const key = Object.keys(R8D1951)[0]
    expect(r8d1951Line(key)).toContain(r8d1951Of(key)!.text)
  })
})
