import { describe, it, expect } from 'vitest'
import { R8D0787, r8d0787Of, r8d0787Line, r8d0787Level, isR8D0787, r8d0787Ids } from '../shared/social/npcR8d0787'

describe('NPC 廉洁骨', () => {
  it('每人都有廉洁骨记录', () => {
    for (const key of Object.keys(R8D0787)) {
      const v = r8d0787Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0787Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0787)[0]
    const v = r8d0787Of(key)!
    v.text = '污染'
    expect(r8d0787Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0787Of(bad)).toBeNull()
      expect(r8d0787Line(bad)).toBe('')
      expect(r8d0787Level(bad)).toBe(0)
      expect(isR8D0787(bad)).toBe(false)
    }
  })

  it('r8d0787Ids 与表键一致', () => {
    expect(r8d0787Ids()).toEqual(Object.keys(R8D0787))
  })

  it('r8d0787Level / isR8D0787 一致', () => {
    for (const key of Object.keys(R8D0787)) expect(r8d0787Level(key)).toBe(r8d0787Of(key)!.level)
    const hit = Object.keys(R8D0787).find((k) => r8d0787Level(k) >= 2)!
    expect(isR8D0787(hit)).toBe(true)
    expect(isR8D0787('nope')).toBe(false)
  })

  it('r8d0787Line 含文字', () => {
    const key = Object.keys(R8D0787)[0]
    expect(r8d0787Line(key)).toContain(r8d0787Of(key)!.text)
  })
})
