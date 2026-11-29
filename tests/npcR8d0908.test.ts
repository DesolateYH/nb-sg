import { describe, it, expect } from 'vitest'
import { R8D0908, r8d0908Of, r8d0908Line, r8d0908Level, isR8D0908, r8d0908Ids } from '../shared/social/npcR8d0908'

describe('NPC 沉稳锋', () => {
  it('每人都有沉稳锋记录', () => {
    for (const key of Object.keys(R8D0908)) {
      const v = r8d0908Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0908Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0908)[0]
    const v = r8d0908Of(key)!
    v.text = '污染'
    expect(r8d0908Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0908Of(bad)).toBeNull()
      expect(r8d0908Line(bad)).toBe('')
      expect(r8d0908Level(bad)).toBe(0)
      expect(isR8D0908(bad)).toBe(false)
    }
  })

  it('r8d0908Ids 与表键一致', () => {
    expect(r8d0908Ids()).toEqual(Object.keys(R8D0908))
  })

  it('r8d0908Level / isR8D0908 一致', () => {
    for (const key of Object.keys(R8D0908)) expect(r8d0908Level(key)).toBe(r8d0908Of(key)!.level)
    const hit = Object.keys(R8D0908).find((k) => r8d0908Level(k) >= 3)!
    expect(isR8D0908(hit)).toBe(true)
    expect(isR8D0908('nope')).toBe(false)
  })

  it('r8d0908Line 含文字', () => {
    const key = Object.keys(R8D0908)[0]
    expect(r8d0908Line(key)).toContain(r8d0908Of(key)!.text)
  })
})
