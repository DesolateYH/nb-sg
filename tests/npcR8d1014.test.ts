import { describe, it, expect } from 'vitest'
import { R8D1014, r8d1014Of, r8d1014Line, r8d1014Level, isR8D1014, r8d1014Ids } from '../shared/social/npcR8d1014'

describe('NPC 决绝志', () => {
  it('每人都有决绝志记录', () => {
    for (const key of Object.keys(R8D1014)) {
      const v = r8d1014Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1014Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1014)[0]
    const v = r8d1014Of(key)!
    v.text = '污染'
    expect(r8d1014Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1014Of(bad)).toBeNull()
      expect(r8d1014Line(bad)).toBe('')
      expect(r8d1014Level(bad)).toBe(0)
      expect(isR8D1014(bad)).toBe(false)
    }
  })

  it('r8d1014Ids 与表键一致', () => {
    expect(r8d1014Ids()).toEqual(Object.keys(R8D1014))
  })

  it('r8d1014Level / isR8D1014 一致', () => {
    for (const key of Object.keys(R8D1014)) expect(r8d1014Level(key)).toBe(r8d1014Of(key)!.level)
    const hit = Object.keys(R8D1014).find((k) => r8d1014Level(k) >= 4)!
    expect(isR8D1014(hit)).toBe(true)
    expect(isR8D1014('nope')).toBe(false)
  })

  it('r8d1014Line 含文字', () => {
    const key = Object.keys(R8D1014)[0]
    expect(r8d1014Line(key)).toContain(r8d1014Of(key)!.text)
  })
})
