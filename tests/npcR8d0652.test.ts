import { describe, it, expect } from 'vitest'
import { R8D0652, r8d0652Of, r8d0652Line, r8d0652Level, isR8D0652, r8d0652Ids } from '../shared/social/npcR8d0652'

describe('NPC 耿直韵', () => {
  it('每人都有耿直韵记录', () => {
    for (const key of Object.keys(R8D0652)) {
      const v = r8d0652Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0652Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0652)[0]
    const v = r8d0652Of(key)!
    v.text = '污染'
    expect(r8d0652Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0652Of(bad)).toBeNull()
      expect(r8d0652Line(bad)).toBe('')
      expect(r8d0652Level(bad)).toBe(0)
      expect(isR8D0652(bad)).toBe(false)
    }
  })

  it('r8d0652Ids 与表键一致', () => {
    expect(r8d0652Ids()).toEqual(Object.keys(R8D0652))
  })

  it('r8d0652Level / isR8D0652 一致', () => {
    for (const key of Object.keys(R8D0652)) expect(r8d0652Level(key)).toBe(r8d0652Of(key)!.level)
    const hit = Object.keys(R8D0652).find((k) => r8d0652Level(k) >= 2)!
    expect(isR8D0652(hit)).toBe(true)
    expect(isR8D0652('nope')).toBe(false)
  })

  it('r8d0652Line 含文字', () => {
    const key = Object.keys(R8D0652)[0]
    expect(r8d0652Line(key)).toContain(r8d0652Of(key)!.text)
  })
})
