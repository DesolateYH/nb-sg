import { describe, it, expect } from 'vitest'
import { R8D2948, r8d2948Of, r8d2948Line, r8d2948Level, isR8D2948, r8d2948Ids } from '../shared/social/npcR8d2948'

describe('NPC 老练穆', () => {
  it('每人都有老练穆记录', () => {
    for (const key of Object.keys(R8D2948)) {
      const v = r8d2948Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2948Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2948)[0]
    const v = r8d2948Of(key)!
    v.text = '污染'
    expect(r8d2948Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2948Of(bad)).toBeNull()
      expect(r8d2948Line(bad)).toBe('')
      expect(r8d2948Level(bad)).toBe(0)
      expect(isR8D2948(bad)).toBe(false)
    }
  })

  it('r8d2948Ids 与表键一致', () => {
    expect(r8d2948Ids()).toEqual(Object.keys(R8D2948))
  })

  it('r8d2948Level / isR8D2948 一致', () => {
    for (const key of Object.keys(R8D2948)) expect(r8d2948Level(key)).toBe(r8d2948Of(key)!.level)
    const hit = Object.keys(R8D2948).find((k) => r8d2948Level(k) >= 3)!
    expect(isR8D2948(hit)).toBe(true)
    expect(isR8D2948('nope')).toBe(false)
  })

  it('r8d2948Line 含文字', () => {
    const key = Object.keys(R8D2948)[0]
    expect(r8d2948Line(key)).toContain(r8d2948Of(key)!.text)
  })
})
