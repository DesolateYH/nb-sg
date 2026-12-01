import { describe, it, expect } from 'vitest'
import { R8D2952, r8d2952Of, r8d2952Line, r8d2952Level, isR8D2952, r8d2952Ids } from '../shared/social/npcR8d2952'

describe('NPC 耿直穆', () => {
  it('每人都有耿直穆记录', () => {
    for (const key of Object.keys(R8D2952)) {
      const v = r8d2952Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2952Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2952)[0]
    const v = r8d2952Of(key)!
    v.text = '污染'
    expect(r8d2952Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2952Of(bad)).toBeNull()
      expect(r8d2952Line(bad)).toBe('')
      expect(r8d2952Level(bad)).toBe(0)
      expect(isR8D2952(bad)).toBe(false)
    }
  })

  it('r8d2952Ids 与表键一致', () => {
    expect(r8d2952Ids()).toEqual(Object.keys(R8D2952))
  })

  it('r8d2952Level / isR8D2952 一致', () => {
    for (const key of Object.keys(R8D2952)) expect(r8d2952Level(key)).toBe(r8d2952Of(key)!.level)
    const hit = Object.keys(R8D2952).find((k) => r8d2952Level(k) >= 2)!
    expect(isR8D2952(hit)).toBe(true)
    expect(isR8D2952('nope')).toBe(false)
  })

  it('r8d2952Line 含文字', () => {
    const key = Object.keys(R8D2952)[0]
    expect(r8d2952Line(key)).toContain(r8d2952Of(key)!.text)
  })
})
