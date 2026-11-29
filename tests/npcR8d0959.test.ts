import { describe, it, expect } from 'vitest'
import { R8D0959, r8d0959Of, r8d0959Line, r8d0959Level, isR8D0959, r8d0959Ids } from '../shared/social/npcR8d0959'

describe('NPC 纯真锋', () => {
  it('每人都有纯真锋记录', () => {
    for (const key of Object.keys(R8D0959)) {
      const v = r8d0959Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0959Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0959)[0]
    const v = r8d0959Of(key)!
    v.text = '污染'
    expect(r8d0959Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0959Of(bad)).toBeNull()
      expect(r8d0959Line(bad)).toBe('')
      expect(r8d0959Level(bad)).toBe(0)
      expect(isR8D0959(bad)).toBe(false)
    }
  })

  it('r8d0959Ids 与表键一致', () => {
    expect(r8d0959Ids()).toEqual(Object.keys(R8D0959))
  })

  it('r8d0959Level / isR8D0959 一致', () => {
    for (const key of Object.keys(R8D0959)) expect(r8d0959Level(key)).toBe(r8d0959Of(key)!.level)
    const hit = Object.keys(R8D0959).find((k) => r8d0959Level(k) >= 4)!
    expect(isR8D0959(hit)).toBe(true)
    expect(isR8D0959('nope')).toBe(false)
  })

  it('r8d0959Line 含文字', () => {
    const key = Object.keys(R8D0959)[0]
    expect(r8d0959Line(key)).toContain(r8d0959Of(key)!.text)
  })
})
