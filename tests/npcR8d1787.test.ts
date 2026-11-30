import { describe, it, expect } from 'vitest'
import { R8D1787, r8d1787Of, r8d1787Line, r8d1787Level, isR8D1787, r8d1787Ids } from '../shared/social/npcR8d1787'

describe('NPC 廉洁品', () => {
  it('每人都有廉洁品记录', () => {
    for (const key of Object.keys(R8D1787)) {
      const v = r8d1787Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1787Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1787)[0]
    const v = r8d1787Of(key)!
    v.text = '污染'
    expect(r8d1787Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1787Of(bad)).toBeNull()
      expect(r8d1787Line(bad)).toBe('')
      expect(r8d1787Level(bad)).toBe(0)
      expect(isR8D1787(bad)).toBe(false)
    }
  })

  it('r8d1787Ids 与表键一致', () => {
    expect(r8d1787Ids()).toEqual(Object.keys(R8D1787))
  })

  it('r8d1787Level / isR8D1787 一致', () => {
    for (const key of Object.keys(R8D1787)) expect(r8d1787Level(key)).toBe(r8d1787Of(key)!.level)
    const hit = Object.keys(R8D1787).find((k) => r8d1787Level(k) >= 2)!
    expect(isR8D1787(hit)).toBe(true)
    expect(isR8D1787('nope')).toBe(false)
  })

  it('r8d1787Line 含文字', () => {
    const key = Object.keys(R8D1787)[0]
    expect(r8d1787Line(key)).toContain(r8d1787Of(key)!.text)
  })
})
