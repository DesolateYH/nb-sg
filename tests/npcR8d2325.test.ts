import { describe, it, expect } from 'vitest'
import { R8D2325, r8d2325Of, r8d2325Line, r8d2325Level, isR8D2325, r8d2325Ids } from '../shared/social/npcR8d2325'

describe('NPC 耐心魂', () => {
  it('每人都有耐心魂记录', () => {
    for (const key of Object.keys(R8D2325)) {
      const v = r8d2325Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2325Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2325)[0]
    const v = r8d2325Of(key)!
    v.text = '污染'
    expect(r8d2325Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2325Of(bad)).toBeNull()
      expect(r8d2325Line(bad)).toBe('')
      expect(r8d2325Level(bad)).toBe(0)
      expect(isR8D2325(bad)).toBe(false)
    }
  })

  it('r8d2325Ids 与表键一致', () => {
    expect(r8d2325Ids()).toEqual(Object.keys(R8D2325))
  })

  it('r8d2325Level / isR8D2325 一致', () => {
    for (const key of Object.keys(R8D2325)) expect(r8d2325Level(key)).toBe(r8d2325Of(key)!.level)
    const hit = Object.keys(R8D2325).find((k) => r8d2325Level(k) >= 5)!
    expect(isR8D2325(hit)).toBe(true)
    expect(isR8D2325('nope')).toBe(false)
  })

  it('r8d2325Line 含文字', () => {
    const key = Object.keys(R8D2325)[0]
    expect(r8d2325Line(key)).toContain(r8d2325Of(key)!.text)
  })
})
