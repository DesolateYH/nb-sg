import { describe, it, expect } from 'vitest'
import { R8D0593, r8d0593Of, r8d0593Line, r8d0593Level, isR8D0593, r8d0593Ids } from '../shared/social/npcR8d0593'

describe('NPC 无私神', () => {
  it('每人都有无私神记录', () => {
    for (const key of Object.keys(R8D0593)) {
      const v = r8d0593Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0593Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0593)[0]
    const v = r8d0593Of(key)!
    v.text = '污染'
    expect(r8d0593Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0593Of(bad)).toBeNull()
      expect(r8d0593Line(bad)).toBe('')
      expect(r8d0593Level(bad)).toBe(0)
      expect(isR8D0593(bad)).toBe(false)
    }
  })

  it('r8d0593Ids 与表键一致', () => {
    expect(r8d0593Ids()).toEqual(Object.keys(R8D0593))
  })

  it('r8d0593Level / isR8D0593 一致', () => {
    for (const key of Object.keys(R8D0593)) expect(r8d0593Level(key)).toBe(r8d0593Of(key)!.level)
    const hit = Object.keys(R8D0593).find((k) => r8d0593Level(k) >= 3)!
    expect(isR8D0593(hit)).toBe(true)
    expect(isR8D0593('nope')).toBe(false)
  })

  it('r8d0593Line 含文字', () => {
    const key = Object.keys(R8D0593)[0]
    expect(r8d0593Line(key)).toContain(r8d0593Of(key)!.text)
  })
})
