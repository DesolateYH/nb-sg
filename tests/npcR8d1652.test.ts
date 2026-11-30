import { describe, it, expect } from 'vitest'
import { R8D1652, r8d1652Of, r8d1652Line, r8d1652Level, isR8D1652, r8d1652Ids } from '../shared/social/npcR8d1652'

describe('NPC 耿直识', () => {
  it('每人都有耿直识记录', () => {
    for (const key of Object.keys(R8D1652)) {
      const v = r8d1652Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1652Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1652)[0]
    const v = r8d1652Of(key)!
    v.text = '污染'
    expect(r8d1652Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1652Of(bad)).toBeNull()
      expect(r8d1652Line(bad)).toBe('')
      expect(r8d1652Level(bad)).toBe(0)
      expect(isR8D1652(bad)).toBe(false)
    }
  })

  it('r8d1652Ids 与表键一致', () => {
    expect(r8d1652Ids()).toEqual(Object.keys(R8D1652))
  })

  it('r8d1652Level / isR8D1652 一致', () => {
    for (const key of Object.keys(R8D1652)) expect(r8d1652Level(key)).toBe(r8d1652Of(key)!.level)
    const hit = Object.keys(R8D1652).find((k) => r8d1652Level(k) >= 2)!
    expect(isR8D1652(hit)).toBe(true)
    expect(isR8D1652('nope')).toBe(false)
  })

  it('r8d1652Line 含文字', () => {
    const key = Object.keys(R8D1652)[0]
    expect(r8d1652Line(key)).toContain(r8d1652Of(key)!.text)
  })
})
