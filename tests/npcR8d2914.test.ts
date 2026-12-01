import { describe, it, expect } from 'vitest'
import { R8D2914, r8d2914Of, r8d2914Line, r8d2914Level, isR8D2914, r8d2914Ids } from '../shared/social/npcR8d2914'

describe('NPC 决绝穆', () => {
  it('每人都有决绝穆记录', () => {
    for (const key of Object.keys(R8D2914)) {
      const v = r8d2914Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2914Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2914)[0]
    const v = r8d2914Of(key)!
    v.text = '污染'
    expect(r8d2914Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2914Of(bad)).toBeNull()
      expect(r8d2914Line(bad)).toBe('')
      expect(r8d2914Level(bad)).toBe(0)
      expect(isR8D2914(bad)).toBe(false)
    }
  })

  it('r8d2914Ids 与表键一致', () => {
    expect(r8d2914Ids()).toEqual(Object.keys(R8D2914))
  })

  it('r8d2914Level / isR8D2914 一致', () => {
    for (const key of Object.keys(R8D2914)) expect(r8d2914Level(key)).toBe(r8d2914Of(key)!.level)
    const hit = Object.keys(R8D2914).find((k) => r8d2914Level(k) >= 4)!
    expect(isR8D2914(hit)).toBe(true)
    expect(isR8D2914('nope')).toBe(false)
  })

  it('r8d2914Line 含文字', () => {
    const key = Object.keys(R8D2914)[0]
    expect(r8d2914Line(key)).toContain(r8d2914Of(key)!.text)
  })
})
