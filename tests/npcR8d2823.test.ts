import { describe, it, expect } from 'vitest'
import { R8D2823, r8d2823Of, r8d2823Line, r8d2823Level, isR8D2823, r8d2823Ids } from '../shared/social/npcR8d2823'

describe('NPC 细致肃', () => {
  it('每人都有细致肃记录', () => {
    for (const key of Object.keys(R8D2823)) {
      const v = r8d2823Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2823Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2823)[0]
    const v = r8d2823Of(key)!
    v.text = '污染'
    expect(r8d2823Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2823Of(bad)).toBeNull()
      expect(r8d2823Line(bad)).toBe('')
      expect(r8d2823Level(bad)).toBe(0)
      expect(isR8D2823(bad)).toBe(false)
    }
  })

  it('r8d2823Ids 与表键一致', () => {
    expect(r8d2823Ids()).toEqual(Object.keys(R8D2823))
  })

  it('r8d2823Level / isR8D2823 一致', () => {
    for (const key of Object.keys(R8D2823)) expect(r8d2823Level(key)).toBe(r8d2823Of(key)!.level)
    const hit = Object.keys(R8D2823).find((k) => r8d2823Level(k) >= 3)!
    expect(isR8D2823(hit)).toBe(true)
    expect(isR8D2823('nope')).toBe(false)
  })

  it('r8d2823Line 含文字', () => {
    const key = Object.keys(R8D2823)[0]
    expect(r8d2823Line(key)).toContain(r8d2823Of(key)!.text)
  })
})
