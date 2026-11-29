import { describe, it, expect } from 'vitest'
import { R8D0747, r8d0747Of, r8d0747Line, r8d0747Level, isR8D0747, r8d0747Ids } from '../shared/social/npcR8d0747'

describe('NPC 精明骨', () => {
  it('每人都有精明骨记录', () => {
    for (const key of Object.keys(R8D0747)) {
      const v = r8d0747Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0747Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0747)[0]
    const v = r8d0747Of(key)!
    v.text = '污染'
    expect(r8d0747Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0747Of(bad)).toBeNull()
      expect(r8d0747Line(bad)).toBe('')
      expect(r8d0747Level(bad)).toBe(0)
      expect(isR8D0747(bad)).toBe(false)
    }
  })

  it('r8d0747Ids 与表键一致', () => {
    expect(r8d0747Ids()).toEqual(Object.keys(R8D0747))
  })

  it('r8d0747Level / isR8D0747 一致', () => {
    for (const key of Object.keys(R8D0747)) expect(r8d0747Level(key)).toBe(r8d0747Of(key)!.level)
    const hit = Object.keys(R8D0747).find((k) => r8d0747Level(k) >= 2)!
    expect(isR8D0747(hit)).toBe(true)
    expect(isR8D0747('nope')).toBe(false)
  })

  it('r8d0747Line 含文字', () => {
    const key = Object.keys(R8D0747)[0]
    expect(r8d0747Line(key)).toContain(r8d0747Of(key)!.text)
  })
})
