import { describe, it, expect } from 'vitest'
import { R8D2248, r8d2248Of, r8d2248Line, r8d2248Level, isR8D2248, r8d2248Ids } from '../shared/social/npcR8d2248'

describe('NPC 老练态', () => {
  it('每人都有老练态记录', () => {
    for (const key of Object.keys(R8D2248)) {
      const v = r8d2248Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2248Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2248)[0]
    const v = r8d2248Of(key)!
    v.text = '污染'
    expect(r8d2248Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2248Of(bad)).toBeNull()
      expect(r8d2248Line(bad)).toBe('')
      expect(r8d2248Level(bad)).toBe(0)
      expect(isR8D2248(bad)).toBe(false)
    }
  })

  it('r8d2248Ids 与表键一致', () => {
    expect(r8d2248Ids()).toEqual(Object.keys(R8D2248))
  })

  it('r8d2248Level / isR8D2248 一致', () => {
    for (const key of Object.keys(R8D2248)) expect(r8d2248Level(key)).toBe(r8d2248Of(key)!.level)
    const hit = Object.keys(R8D2248).find((k) => r8d2248Level(k) >= 3)!
    expect(isR8D2248(hit)).toBe(true)
    expect(isR8D2248('nope')).toBe(false)
  })

  it('r8d2248Line 含文字', () => {
    const key = Object.keys(R8D2248)[0]
    expect(r8d2248Line(key)).toContain(r8d2248Of(key)!.text)
  })
})
