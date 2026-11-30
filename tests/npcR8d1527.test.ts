import { describe, it, expect } from 'vitest'
import { R8D1527, r8d1527Of, r8d1527Line, r8d1527Level, isR8D1527, r8d1527Ids } from '../shared/social/npcR8d1527'

describe('NPC 稳重见', () => {
  it('每人都有稳重见记录', () => {
    for (const key of Object.keys(R8D1527)) {
      const v = r8d1527Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1527Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1527)[0]
    const v = r8d1527Of(key)!
    v.text = '污染'
    expect(r8d1527Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1527Of(bad)).toBeNull()
      expect(r8d1527Line(bad)).toBe('')
      expect(r8d1527Level(bad)).toBe(0)
      expect(isR8D1527(bad)).toBe(false)
    }
  })

  it('r8d1527Ids 与表键一致', () => {
    expect(r8d1527Ids()).toEqual(Object.keys(R8D1527))
  })

  it('r8d1527Level / isR8D1527 一致', () => {
    for (const key of Object.keys(R8D1527)) expect(r8d1527Level(key)).toBe(r8d1527Of(key)!.level)
    const hit = Object.keys(R8D1527).find((k) => r8d1527Level(k) >= 2)!
    expect(isR8D1527(hit)).toBe(true)
    expect(isR8D1527('nope')).toBe(false)
  })

  it('r8d1527Line 含文字', () => {
    const key = Object.keys(R8D1527)[0]
    expect(r8d1527Line(key)).toContain(r8d1527Of(key)!.text)
  })
})
