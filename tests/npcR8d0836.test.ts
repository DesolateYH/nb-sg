import { describe, it, expect } from 'vitest'
import { R8D0836, r8d0836Of, r8d0836Line, r8d0836Level, isR8D0836, r8d0836Ids } from '../shared/social/npcR8d0836'

describe('NPC 大度胆', () => {
  it('每人都有大度胆记录', () => {
    for (const key of Object.keys(R8D0836)) {
      const v = r8d0836Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0836Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0836)[0]
    const v = r8d0836Of(key)!
    v.text = '污染'
    expect(r8d0836Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0836Of(bad)).toBeNull()
      expect(r8d0836Line(bad)).toBe('')
      expect(r8d0836Level(bad)).toBe(0)
      expect(isR8D0836(bad)).toBe(false)
    }
  })

  it('r8d0836Ids 与表键一致', () => {
    expect(r8d0836Ids()).toEqual(Object.keys(R8D0836))
  })

  it('r8d0836Level / isR8D0836 一致', () => {
    for (const key of Object.keys(R8D0836)) expect(r8d0836Level(key)).toBe(r8d0836Of(key)!.level)
    const hit = Object.keys(R8D0836).find((k) => r8d0836Level(k) >= 1)!
    expect(isR8D0836(hit)).toBe(true)
    expect(isR8D0836('nope')).toBe(false)
  })

  it('r8d0836Line 含文字', () => {
    const key = Object.keys(R8D0836)[0]
    expect(r8d0836Line(key)).toContain(r8d0836Of(key)!.text)
  })
})
