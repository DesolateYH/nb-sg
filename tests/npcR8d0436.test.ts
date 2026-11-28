import { describe, it, expect } from 'vitest'
import { R8D0436, r8d0436Of, r8d0436Line, r8d0436Level, isR8D0436, r8d0436Ids } from '../shared/social/npcR8d0436'

describe('NPC 大度气', () => {
  it('每人都有大度气记录', () => {
    for (const key of Object.keys(R8D0436)) {
      const v = r8d0436Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0436Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0436)[0]
    const v = r8d0436Of(key)!
    v.text = '污染'
    expect(r8d0436Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0436Of(bad)).toBeNull()
      expect(r8d0436Line(bad)).toBe('')
      expect(r8d0436Level(bad)).toBe(0)
      expect(isR8D0436(bad)).toBe(false)
    }
  })

  it('r8d0436Ids 与表键一致', () => {
    expect(r8d0436Ids()).toEqual(Object.keys(R8D0436))
  })

  it('r8d0436Level / isR8D0436 一致', () => {
    for (const key of Object.keys(R8D0436)) expect(r8d0436Level(key)).toBe(r8d0436Of(key)!.level)
    const hit = Object.keys(R8D0436).find((k) => r8d0436Level(k) >= 1)!
    expect(isR8D0436(hit)).toBe(true)
    expect(isR8D0436('nope')).toBe(false)
  })

  it('r8d0436Line 含文字', () => {
    const key = Object.keys(R8D0436)[0]
    expect(r8d0436Line(key)).toContain(r8d0436Of(key)!.text)
  })
})
