import { describe, it, expect } from 'vitest'
import { R8D0970, r8d0970Of, r8d0970Line, r8d0970Level, isR8D0970, r8d0970Ids } from '../shared/social/npcR8d0970'

describe('NPC 无畏锋', () => {
  it('每人都有无畏锋记录', () => {
    for (const key of Object.keys(R8D0970)) {
      const v = r8d0970Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0970Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0970)[0]
    const v = r8d0970Of(key)!
    v.text = '污染'
    expect(r8d0970Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0970Of(bad)).toBeNull()
      expect(r8d0970Line(bad)).toBe('')
      expect(r8d0970Level(bad)).toBe(0)
      expect(isR8D0970(bad)).toBe(false)
    }
  })

  it('r8d0970Ids 与表键一致', () => {
    expect(r8d0970Ids()).toEqual(Object.keys(R8D0970))
  })

  it('r8d0970Level / isR8D0970 一致', () => {
    for (const key of Object.keys(R8D0970)) expect(r8d0970Level(key)).toBe(r8d0970Of(key)!.level)
    const hit = Object.keys(R8D0970).find((k) => r8d0970Level(k) >= 5)!
    expect(isR8D0970(hit)).toBe(true)
    expect(isR8D0970('nope')).toBe(false)
  })

  it('r8d0970Line 含文字', () => {
    const key = Object.keys(R8D0970)[0]
    expect(r8d0970Line(key)).toContain(r8d0970Of(key)!.text)
  })
})
