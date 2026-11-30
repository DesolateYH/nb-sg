import { describe, it, expect } from 'vitest'
import { R8D1823, r8d1823Of, r8d1823Line, r8d1823Level, isR8D1823, r8d1823Ids } from '../shared/social/npcR8d1823'

describe('NPC 细致格', () => {
  it('每人都有细致格记录', () => {
    for (const key of Object.keys(R8D1823)) {
      const v = r8d1823Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1823Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1823)[0]
    const v = r8d1823Of(key)!
    v.text = '污染'
    expect(r8d1823Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1823Of(bad)).toBeNull()
      expect(r8d1823Line(bad)).toBe('')
      expect(r8d1823Level(bad)).toBe(0)
      expect(isR8D1823(bad)).toBe(false)
    }
  })

  it('r8d1823Ids 与表键一致', () => {
    expect(r8d1823Ids()).toEqual(Object.keys(R8D1823))
  })

  it('r8d1823Level / isR8D1823 一致', () => {
    for (const key of Object.keys(R8D1823)) expect(r8d1823Level(key)).toBe(r8d1823Of(key)!.level)
    const hit = Object.keys(R8D1823).find((k) => r8d1823Level(k) >= 3)!
    expect(isR8D1823(hit)).toBe(true)
    expect(isR8D1823('nope')).toBe(false)
  })

  it('r8d1823Line 含文字', () => {
    const key = Object.keys(R8D1823)[0]
    expect(r8d1823Line(key)).toContain(r8d1823Of(key)!.text)
  })
})
