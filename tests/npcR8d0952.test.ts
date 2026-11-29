import { describe, it, expect } from 'vitest'
import { R8D0952, r8d0952Of, r8d0952Line, r8d0952Level, isR8D0952, r8d0952Ids } from '../shared/social/npcR8d0952'

describe('NPC 耿直锋', () => {
  it('每人都有耿直锋记录', () => {
    for (const key of Object.keys(R8D0952)) {
      const v = r8d0952Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0952Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0952)[0]
    const v = r8d0952Of(key)!
    v.text = '污染'
    expect(r8d0952Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0952Of(bad)).toBeNull()
      expect(r8d0952Line(bad)).toBe('')
      expect(r8d0952Level(bad)).toBe(0)
      expect(isR8D0952(bad)).toBe(false)
    }
  })

  it('r8d0952Ids 与表键一致', () => {
    expect(r8d0952Ids()).toEqual(Object.keys(R8D0952))
  })

  it('r8d0952Level / isR8D0952 一致', () => {
    for (const key of Object.keys(R8D0952)) expect(r8d0952Level(key)).toBe(r8d0952Of(key)!.level)
    const hit = Object.keys(R8D0952).find((k) => r8d0952Level(k) >= 2)!
    expect(isR8D0952(hit)).toBe(true)
    expect(isR8D0952('nope')).toBe(false)
  })

  it('r8d0952Line 含文字', () => {
    const key = Object.keys(R8D0952)[0]
    expect(r8d0952Line(key)).toContain(r8d0952Of(key)!.text)
  })
})
