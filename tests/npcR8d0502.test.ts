import { describe, it, expect } from 'vitest'
import { R8D0502, r8d0502Of, r8d0502Line, r8d0502Level, isR8D0502, r8d0502Ids } from '../shared/social/npcR8d0502'

describe('NPC 睿智神', () => {
  it('每人都有睿智神记录', () => {
    for (const key of Object.keys(R8D0502)) {
      const v = r8d0502Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0502Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0502)[0]
    const v = r8d0502Of(key)!
    v.text = '污染'
    expect(r8d0502Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0502Of(bad)).toBeNull()
      expect(r8d0502Line(bad)).toBe('')
      expect(r8d0502Level(bad)).toBe(0)
      expect(isR8D0502(bad)).toBe(false)
    }
  })

  it('r8d0502Ids 与表键一致', () => {
    expect(r8d0502Ids()).toEqual(Object.keys(R8D0502))
  })

  it('r8d0502Level / isR8D0502 一致', () => {
    for (const key of Object.keys(R8D0502)) expect(r8d0502Level(key)).toBe(r8d0502Of(key)!.level)
    const hit = Object.keys(R8D0502).find((k) => r8d0502Level(k) >= 2)!
    expect(isR8D0502(hit)).toBe(true)
    expect(isR8D0502('nope')).toBe(false)
  })

  it('r8d0502Line 含文字', () => {
    const key = Object.keys(R8D0502)[0]
    expect(r8d0502Line(key)).toContain(r8d0502Of(key)!.text)
  })
})
