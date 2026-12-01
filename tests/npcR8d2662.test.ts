import { describe, it, expect } from 'vitest'
import { R8D2662, r8d2662Of, r8d2662Line, r8d2662Level, isR8D2662, r8d2662Ids } from '../shared/social/npcR8d2662'

describe('NPC 诙谐韧', () => {
  it('每人都有诙谐韧记录', () => {
    for (const key of Object.keys(R8D2662)) {
      const v = r8d2662Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2662Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2662)[0]
    const v = r8d2662Of(key)!
    v.text = '污染'
    expect(r8d2662Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2662Of(bad)).toBeNull()
      expect(r8d2662Line(bad)).toBe('')
      expect(r8d2662Level(bad)).toBe(0)
      expect(isR8D2662(bad)).toBe(false)
    }
  })

  it('r8d2662Ids 与表键一致', () => {
    expect(r8d2662Ids()).toEqual(Object.keys(R8D2662))
  })

  it('r8d2662Level / isR8D2662 一致', () => {
    for (const key of Object.keys(R8D2662)) expect(r8d2662Level(key)).toBe(r8d2662Of(key)!.level)
    const hit = Object.keys(R8D2662).find((k) => r8d2662Level(k) >= 2)!
    expect(isR8D2662(hit)).toBe(true)
    expect(isR8D2662('nope')).toBe(false)
  })

  it('r8d2662Line 含文字', () => {
    const key = Object.keys(R8D2662)[0]
    expect(r8d2662Line(key)).toContain(r8d2662Of(key)!.text)
  })
})
