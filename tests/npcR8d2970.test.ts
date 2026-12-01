import { describe, it, expect } from 'vitest'
import { R8D2970, r8d2970Of, r8d2970Line, r8d2970Level, isR8D2970, r8d2970Ids } from '../shared/social/npcR8d2970'

describe('NPC 无畏穆', () => {
  it('每人都有无畏穆记录', () => {
    for (const key of Object.keys(R8D2970)) {
      const v = r8d2970Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2970Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2970)[0]
    const v = r8d2970Of(key)!
    v.text = '污染'
    expect(r8d2970Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2970Of(bad)).toBeNull()
      expect(r8d2970Line(bad)).toBe('')
      expect(r8d2970Level(bad)).toBe(0)
      expect(isR8D2970(bad)).toBe(false)
    }
  })

  it('r8d2970Ids 与表键一致', () => {
    expect(r8d2970Ids()).toEqual(Object.keys(R8D2970))
  })

  it('r8d2970Level / isR8D2970 一致', () => {
    for (const key of Object.keys(R8D2970)) expect(r8d2970Level(key)).toBe(r8d2970Of(key)!.level)
    const hit = Object.keys(R8D2970).find((k) => r8d2970Level(k) >= 5)!
    expect(isR8D2970(hit)).toBe(true)
    expect(isR8D2970('nope')).toBe(false)
  })

  it('r8d2970Line 含文字', () => {
    const key = Object.keys(R8D2970)[0]
    expect(r8d2970Line(key)).toContain(r8d2970Of(key)!.text)
  })
})
