import { describe, it, expect } from 'vitest'
import { R8D0998, r8d0998Of, r8d0998Line, r8d0998Level, isR8D0998, r8d0998Ids } from '../shared/social/npcR8d0998'

describe('NPC 毅力锋', () => {
  it('每人都有毅力锋记录', () => {
    for (const key of Object.keys(R8D0998)) {
      const v = r8d0998Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0998Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0998)[0]
    const v = r8d0998Of(key)!
    v.text = '污染'
    expect(r8d0998Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0998Of(bad)).toBeNull()
      expect(r8d0998Line(bad)).toBe('')
      expect(r8d0998Level(bad)).toBe(0)
      expect(isR8D0998(bad)).toBe(false)
    }
  })

  it('r8d0998Ids 与表键一致', () => {
    expect(r8d0998Ids()).toEqual(Object.keys(R8D0998))
  })

  it('r8d0998Level / isR8D0998 一致', () => {
    for (const key of Object.keys(R8D0998)) expect(r8d0998Level(key)).toBe(r8d0998Of(key)!.level)
    const hit = Object.keys(R8D0998).find((k) => r8d0998Level(k) >= 3)!
    expect(isR8D0998(hit)).toBe(true)
    expect(isR8D0998('nope')).toBe(false)
  })

  it('r8d0998Line 含文字', () => {
    const key = Object.keys(R8D0998)[0]
    expect(r8d0998Line(key)).toContain(r8d0998Of(key)!.text)
  })
})
