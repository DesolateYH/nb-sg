import { describe, it, expect } from 'vitest'
import { R8D0770, r8d0770Of, r8d0770Line, r8d0770Level, isR8D0770, r8d0770Ids } from '../shared/social/npcR8d0770'

describe('NPC 无畏骨', () => {
  it('每人都有无畏骨记录', () => {
    for (const key of Object.keys(R8D0770)) {
      const v = r8d0770Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0770Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0770)[0]
    const v = r8d0770Of(key)!
    v.text = '污染'
    expect(r8d0770Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0770Of(bad)).toBeNull()
      expect(r8d0770Line(bad)).toBe('')
      expect(r8d0770Level(bad)).toBe(0)
      expect(isR8D0770(bad)).toBe(false)
    }
  })

  it('r8d0770Ids 与表键一致', () => {
    expect(r8d0770Ids()).toEqual(Object.keys(R8D0770))
  })

  it('r8d0770Level / isR8D0770 一致', () => {
    for (const key of Object.keys(R8D0770)) expect(r8d0770Level(key)).toBe(r8d0770Of(key)!.level)
    const hit = Object.keys(R8D0770).find((k) => r8d0770Level(k) >= 5)!
    expect(isR8D0770(hit)).toBe(true)
    expect(isR8D0770('nope')).toBe(false)
  })

  it('r8d0770Line 含文字', () => {
    const key = Object.keys(R8D0770)[0]
    expect(r8d0770Line(key)).toContain(r8d0770Of(key)!.text)
  })
})
