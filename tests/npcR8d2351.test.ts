import { describe, it, expect } from 'vitest'
import { R8D2351, r8d2351Of, r8d2351Line, r8d2351Level, isR8D2351, r8d2351Ids } from '../shared/social/npcR8d2351'

describe('NPC 正直魂', () => {
  it('每人都有正直魂记录', () => {
    for (const key of Object.keys(R8D2351)) {
      const v = r8d2351Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2351Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2351)[0]
    const v = r8d2351Of(key)!
    v.text = '污染'
    expect(r8d2351Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2351Of(bad)).toBeNull()
      expect(r8d2351Line(bad)).toBe('')
      expect(r8d2351Level(bad)).toBe(0)
      expect(isR8D2351(bad)).toBe(false)
    }
  })

  it('r8d2351Ids 与表键一致', () => {
    expect(r8d2351Ids()).toEqual(Object.keys(R8D2351))
  })

  it('r8d2351Level / isR8D2351 一致', () => {
    for (const key of Object.keys(R8D2351)) expect(r8d2351Level(key)).toBe(r8d2351Of(key)!.level)
    const hit = Object.keys(R8D2351).find((k) => r8d2351Level(k) >= 1)!
    expect(isR8D2351(hit)).toBe(true)
    expect(isR8D2351('nope')).toBe(false)
  })

  it('r8d2351Line 含文字', () => {
    const key = Object.keys(R8D2351)[0]
    expect(r8d2351Line(key)).toContain(r8d2351Of(key)!.text)
  })
})
