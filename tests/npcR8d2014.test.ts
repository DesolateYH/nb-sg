import { describe, it, expect } from 'vitest'
import { R8D2014, r8d2014Of, r8d2014Line, r8d2014Level, isR8D2014, r8d2014Ids } from '../shared/social/npcR8d2014'

describe('NPC 决绝风', () => {
  it('每人都有决绝风记录', () => {
    for (const key of Object.keys(R8D2014)) {
      const v = r8d2014Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2014Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2014)[0]
    const v = r8d2014Of(key)!
    v.text = '污染'
    expect(r8d2014Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2014Of(bad)).toBeNull()
      expect(r8d2014Line(bad)).toBe('')
      expect(r8d2014Level(bad)).toBe(0)
      expect(isR8D2014(bad)).toBe(false)
    }
  })

  it('r8d2014Ids 与表键一致', () => {
    expect(r8d2014Ids()).toEqual(Object.keys(R8D2014))
  })

  it('r8d2014Level / isR8D2014 一致', () => {
    for (const key of Object.keys(R8D2014)) expect(r8d2014Level(key)).toBe(r8d2014Of(key)!.level)
    const hit = Object.keys(R8D2014).find((k) => r8d2014Level(k) >= 4)!
    expect(isR8D2014(hit)).toBe(true)
    expect(isR8D2014('nope')).toBe(false)
  })

  it('r8d2014Line 含文字', () => {
    const key = Object.keys(R8D2014)[0]
    expect(r8d2014Line(key)).toContain(r8d2014Of(key)!.text)
  })
})
