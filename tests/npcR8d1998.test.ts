import { describe, it, expect } from 'vitest'
import { R8D1998, r8d1998Of, r8d1998Line, r8d1998Level, isR8D1998, r8d1998Ids } from '../shared/social/npcR8d1998'

describe('NPC 毅力怀', () => {
  it('每人都有毅力怀记录', () => {
    for (const key of Object.keys(R8D1998)) {
      const v = r8d1998Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1998Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1998)[0]
    const v = r8d1998Of(key)!
    v.text = '污染'
    expect(r8d1998Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1998Of(bad)).toBeNull()
      expect(r8d1998Line(bad)).toBe('')
      expect(r8d1998Level(bad)).toBe(0)
      expect(isR8D1998(bad)).toBe(false)
    }
  })

  it('r8d1998Ids 与表键一致', () => {
    expect(r8d1998Ids()).toEqual(Object.keys(R8D1998))
  })

  it('r8d1998Level / isR8D1998 一致', () => {
    for (const key of Object.keys(R8D1998)) expect(r8d1998Level(key)).toBe(r8d1998Of(key)!.level)
    const hit = Object.keys(R8D1998).find((k) => r8d1998Level(k) >= 3)!
    expect(isR8D1998(hit)).toBe(true)
    expect(isR8D1998('nope')).toBe(false)
  })

  it('r8d1998Line 含文字', () => {
    const key = Object.keys(R8D1998)[0]
    expect(r8d1998Line(key)).toContain(r8d1998Of(key)!.text)
  })
})
