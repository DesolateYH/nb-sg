import { describe, it, expect } from 'vitest'
import { R8D0515, r8d0515Of, r8d0515Line, r8d0515Level, isR8D0515, r8d0515Ids } from '../shared/social/npcR8d0515'

describe('NPC 刚强神', () => {
  it('每人都有刚强神记录', () => {
    for (const key of Object.keys(R8D0515)) {
      const v = r8d0515Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0515Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0515)[0]
    const v = r8d0515Of(key)!
    v.text = '污染'
    expect(r8d0515Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0515Of(bad)).toBeNull()
      expect(r8d0515Line(bad)).toBe('')
      expect(r8d0515Level(bad)).toBe(0)
      expect(isR8D0515(bad)).toBe(false)
    }
  })

  it('r8d0515Ids 与表键一致', () => {
    expect(r8d0515Ids()).toEqual(Object.keys(R8D0515))
  })

  it('r8d0515Level / isR8D0515 一致', () => {
    for (const key of Object.keys(R8D0515)) expect(r8d0515Level(key)).toBe(r8d0515Of(key)!.level)
    const hit = Object.keys(R8D0515).find((k) => r8d0515Level(k) >= 5)!
    expect(isR8D0515(hit)).toBe(true)
    expect(isR8D0515('nope')).toBe(false)
  })

  it('r8d0515Line 含文字', () => {
    const key = Object.keys(R8D0515)[0]
    expect(r8d0515Line(key)).toContain(r8d0515Of(key)!.text)
  })
})
