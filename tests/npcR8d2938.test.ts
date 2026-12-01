import { describe, it, expect } from 'vitest'
import { R8D2938, r8d2938Of, r8d2938Line, r8d2938Level, isR8D2938, r8d2938Ids } from '../shared/social/npcR8d2938'

describe('NPC 和善穆', () => {
  it('每人都有和善穆记录', () => {
    for (const key of Object.keys(R8D2938)) {
      const v = r8d2938Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2938Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2938)[0]
    const v = r8d2938Of(key)!
    v.text = '污染'
    expect(r8d2938Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2938Of(bad)).toBeNull()
      expect(r8d2938Line(bad)).toBe('')
      expect(r8d2938Level(bad)).toBe(0)
      expect(isR8D2938(bad)).toBe(false)
    }
  })

  it('r8d2938Ids 与表键一致', () => {
    expect(r8d2938Ids()).toEqual(Object.keys(R8D2938))
  })

  it('r8d2938Level / isR8D2938 一致', () => {
    for (const key of Object.keys(R8D2938)) expect(r8d2938Level(key)).toBe(r8d2938Of(key)!.level)
    const hit = Object.keys(R8D2938).find((k) => r8d2938Level(k) >= 3)!
    expect(isR8D2938(hit)).toBe(true)
    expect(isR8D2938('nope')).toBe(false)
  })

  it('r8d2938Line 含文字', () => {
    const key = Object.keys(R8D2938)[0]
    expect(r8d2938Line(key)).toContain(r8d2938Of(key)!.text)
  })
})
