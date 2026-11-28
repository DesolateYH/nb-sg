import { describe, it, expect } from 'vitest'
import { R8D0527, r8d0527Of, r8d0527Line, r8d0527Level, isR8D0527, r8d0527Ids } from '../shared/social/npcR8d0527'

describe('NPC 稳重神', () => {
  it('每人都有稳重神记录', () => {
    for (const key of Object.keys(R8D0527)) {
      const v = r8d0527Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0527Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0527)[0]
    const v = r8d0527Of(key)!
    v.text = '污染'
    expect(r8d0527Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0527Of(bad)).toBeNull()
      expect(r8d0527Line(bad)).toBe('')
      expect(r8d0527Level(bad)).toBe(0)
      expect(isR8D0527(bad)).toBe(false)
    }
  })

  it('r8d0527Ids 与表键一致', () => {
    expect(r8d0527Ids()).toEqual(Object.keys(R8D0527))
  })

  it('r8d0527Level / isR8D0527 一致', () => {
    for (const key of Object.keys(R8D0527)) expect(r8d0527Level(key)).toBe(r8d0527Of(key)!.level)
    const hit = Object.keys(R8D0527).find((k) => r8d0527Level(k) >= 2)!
    expect(isR8D0527(hit)).toBe(true)
    expect(isR8D0527('nope')).toBe(false)
  })

  it('r8d0527Line 含文字', () => {
    const key = Object.keys(R8D0527)[0]
    expect(r8d0527Line(key)).toContain(r8d0527Of(key)!.text)
  })
})
