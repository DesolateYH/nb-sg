import { describe, it, expect } from 'vitest'
import { R8D0914, r8d0914Of, r8d0914Line, r8d0914Level, isR8D0914, r8d0914Ids } from '../shared/social/npcR8d0914'

describe('NPC 决绝锋', () => {
  it('每人都有决绝锋记录', () => {
    for (const key of Object.keys(R8D0914)) {
      const v = r8d0914Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0914Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0914)[0]
    const v = r8d0914Of(key)!
    v.text = '污染'
    expect(r8d0914Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0914Of(bad)).toBeNull()
      expect(r8d0914Line(bad)).toBe('')
      expect(r8d0914Level(bad)).toBe(0)
      expect(isR8D0914(bad)).toBe(false)
    }
  })

  it('r8d0914Ids 与表键一致', () => {
    expect(r8d0914Ids()).toEqual(Object.keys(R8D0914))
  })

  it('r8d0914Level / isR8D0914 一致', () => {
    for (const key of Object.keys(R8D0914)) expect(r8d0914Level(key)).toBe(r8d0914Of(key)!.level)
    const hit = Object.keys(R8D0914).find((k) => r8d0914Level(k) >= 4)!
    expect(isR8D0914(hit)).toBe(true)
    expect(isR8D0914('nope')).toBe(false)
  })

  it('r8d0914Line 含文字', () => {
    const key = Object.keys(R8D0914)[0]
    expect(r8d0914Line(key)).toContain(r8d0914Of(key)!.text)
  })
})
