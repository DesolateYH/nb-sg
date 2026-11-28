import { describe, it, expect } from 'vitest'
import { R8D0073, r8d0073Of, r8d0073Line, r8d0073Level, isR8D0073, r8d0073Ids } from '../shared/social/npcR8d0073'

describe('NPC 豪迈度', () => {
  it('每人都有豪迈度记录', () => {
    for (const key of Object.keys(R8D0073)) {
      const v = r8d0073Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0073Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0073)[0]
    const v = r8d0073Of(key)!
    v.text = '污染'
    expect(r8d0073Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0073Of(bad)).toBeNull()
      expect(r8d0073Line(bad)).toBe('')
      expect(r8d0073Level(bad)).toBe(0)
      expect(isR8D0073(bad)).toBe(false)
    }
  })

  it('r8d0073Ids 与表键一致', () => {
    expect(r8d0073Ids()).toEqual(Object.keys(R8D0073))
  })

  it('r8d0073Level / isR8D0073 一致', () => {
    for (const key of Object.keys(R8D0073)) expect(r8d0073Level(key)).toBe(r8d0073Of(key)!.level)
    const hit = Object.keys(R8D0073).find((k) => r8d0073Level(k) >= 3)!
    expect(isR8D0073(hit)).toBe(true)
    expect(isR8D0073('nope')).toBe(false)
  })

  it('r8d0073Line 含文字', () => {
    const key = Object.keys(R8D0073)[0]
    expect(r8d0073Line(key)).toContain(r8d0073Of(key)!.text)
  })
})
