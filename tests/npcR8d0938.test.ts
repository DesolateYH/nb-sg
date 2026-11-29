import { describe, it, expect } from 'vitest'
import { R8D0938, r8d0938Of, r8d0938Line, r8d0938Level, isR8D0938, r8d0938Ids } from '../shared/social/npcR8d0938'

describe('NPC 和善锋', () => {
  it('每人都有和善锋记录', () => {
    for (const key of Object.keys(R8D0938)) {
      const v = r8d0938Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0938Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0938)[0]
    const v = r8d0938Of(key)!
    v.text = '污染'
    expect(r8d0938Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0938Of(bad)).toBeNull()
      expect(r8d0938Line(bad)).toBe('')
      expect(r8d0938Level(bad)).toBe(0)
      expect(isR8D0938(bad)).toBe(false)
    }
  })

  it('r8d0938Ids 与表键一致', () => {
    expect(r8d0938Ids()).toEqual(Object.keys(R8D0938))
  })

  it('r8d0938Level / isR8D0938 一致', () => {
    for (const key of Object.keys(R8D0938)) expect(r8d0938Level(key)).toBe(r8d0938Of(key)!.level)
    const hit = Object.keys(R8D0938).find((k) => r8d0938Level(k) >= 3)!
    expect(isR8D0938(hit)).toBe(true)
    expect(isR8D0938('nope')).toBe(false)
  })

  it('r8d0938Line 含文字', () => {
    const key = Object.keys(R8D0938)[0]
    expect(r8d0938Line(key)).toContain(r8d0938Of(key)!.text)
  })
})
