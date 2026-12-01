import { describe, it, expect } from 'vitest'
import { R8D2787, r8d2787Of, r8d2787Line, r8d2787Level, isR8D2787, r8d2787Ids } from '../shared/social/npcR8d2787'

describe('NPC 廉洁朗', () => {
  it('每人都有廉洁朗记录', () => {
    for (const key of Object.keys(R8D2787)) {
      const v = r8d2787Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2787Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2787)[0]
    const v = r8d2787Of(key)!
    v.text = '污染'
    expect(r8d2787Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2787Of(bad)).toBeNull()
      expect(r8d2787Line(bad)).toBe('')
      expect(r8d2787Level(bad)).toBe(0)
      expect(isR8D2787(bad)).toBe(false)
    }
  })

  it('r8d2787Ids 与表键一致', () => {
    expect(r8d2787Ids()).toEqual(Object.keys(R8D2787))
  })

  it('r8d2787Level / isR8D2787 一致', () => {
    for (const key of Object.keys(R8D2787)) expect(r8d2787Level(key)).toBe(r8d2787Of(key)!.level)
    const hit = Object.keys(R8D2787).find((k) => r8d2787Level(k) >= 2)!
    expect(isR8D2787(hit)).toBe(true)
    expect(isR8D2787('nope')).toBe(false)
  })

  it('r8d2787Line 含文字', () => {
    const key = Object.keys(R8D2787)[0]
    expect(r8d2787Line(key)).toContain(r8d2787Of(key)!.text)
  })
})
