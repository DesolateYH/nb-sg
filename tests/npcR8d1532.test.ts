import { describe, it, expect } from 'vitest'
import { R8D1532, r8d1532Of, r8d1532Line, r8d1532Level, isR8D1532, r8d1532Ids } from '../shared/social/npcR8d1532'

describe('NPC 热情见', () => {
  it('每人都有热情见记录', () => {
    for (const key of Object.keys(R8D1532)) {
      const v = r8d1532Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1532Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1532)[0]
    const v = r8d1532Of(key)!
    v.text = '污染'
    expect(r8d1532Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1532Of(bad)).toBeNull()
      expect(r8d1532Line(bad)).toBe('')
      expect(r8d1532Level(bad)).toBe(0)
      expect(isR8D1532(bad)).toBe(false)
    }
  })

  it('r8d1532Ids 与表键一致', () => {
    expect(r8d1532Ids()).toEqual(Object.keys(R8D1532))
  })

  it('r8d1532Level / isR8D1532 一致', () => {
    for (const key of Object.keys(R8D1532)) expect(r8d1532Level(key)).toBe(r8d1532Of(key)!.level)
    const hit = Object.keys(R8D1532).find((k) => r8d1532Level(k) >= 2)!
    expect(isR8D1532(hit)).toBe(true)
    expect(isR8D1532('nope')).toBe(false)
  })

  it('r8d1532Line 含文字', () => {
    const key = Object.keys(R8D1532)[0]
    expect(r8d1532Line(key)).toContain(r8d1532Of(key)!.text)
  })
})
