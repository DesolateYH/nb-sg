import { describe, it, expect } from 'vitest'
import { R8D1403, r8d1403Of, r8d1403Line, r8d1403Level, isR8D1403, r8d1403Ids } from '../shared/social/npcR8d1403'

describe('NPC 机敏思', () => {
  it('每人都有机敏思记录', () => {
    for (const key of Object.keys(R8D1403)) {
      const v = r8d1403Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1403Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1403)[0]
    const v = r8d1403Of(key)!
    v.text = '污染'
    expect(r8d1403Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1403Of(bad)).toBeNull()
      expect(r8d1403Line(bad)).toBe('')
      expect(r8d1403Level(bad)).toBe(0)
      expect(isR8D1403(bad)).toBe(false)
    }
  })

  it('r8d1403Ids 与表键一致', () => {
    expect(r8d1403Ids()).toEqual(Object.keys(R8D1403))
  })

  it('r8d1403Level / isR8D1403 一致', () => {
    for (const key of Object.keys(R8D1403)) expect(r8d1403Level(key)).toBe(r8d1403Of(key)!.level)
    const hit = Object.keys(R8D1403).find((k) => r8d1403Level(k) >= 3)!
    expect(isR8D1403(hit)).toBe(true)
    expect(isR8D1403('nope')).toBe(false)
  })

  it('r8d1403Line 含文字', () => {
    const key = Object.keys(R8D1403)[0]
    expect(r8d1403Line(key)).toContain(r8d1403Of(key)!.text)
  })
})
