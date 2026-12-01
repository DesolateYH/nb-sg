import { describe, it, expect } from 'vitest'
import { R8D2836, r8d2836Of, r8d2836Line, r8d2836Level, isR8D2836, r8d2836Ids } from '../shared/social/npcR8d2836'

describe('NPC 大度肃', () => {
  it('每人都有大度肃记录', () => {
    for (const key of Object.keys(R8D2836)) {
      const v = r8d2836Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2836Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2836)[0]
    const v = r8d2836Of(key)!
    v.text = '污染'
    expect(r8d2836Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2836Of(bad)).toBeNull()
      expect(r8d2836Line(bad)).toBe('')
      expect(r8d2836Level(bad)).toBe(0)
      expect(isR8D2836(bad)).toBe(false)
    }
  })

  it('r8d2836Ids 与表键一致', () => {
    expect(r8d2836Ids()).toEqual(Object.keys(R8D2836))
  })

  it('r8d2836Level / isR8D2836 一致', () => {
    for (const key of Object.keys(R8D2836)) expect(r8d2836Level(key)).toBe(r8d2836Of(key)!.level)
    const hit = Object.keys(R8D2836).find((k) => r8d2836Level(k) >= 1)!
    expect(isR8D2836(hit)).toBe(true)
    expect(isR8D2836('nope')).toBe(false)
  })

  it('r8d2836Line 含文字', () => {
    const key = Object.keys(R8D2836)[0]
    expect(r8d2836Line(key)).toContain(r8d2836Of(key)!.text)
  })
})
