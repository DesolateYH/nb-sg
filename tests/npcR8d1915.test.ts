import { describe, it, expect } from 'vitest'
import { R8D1915, r8d1915Of, r8d1915Line, r8d1915Level, isR8D1915, r8d1915Ids } from '../shared/social/npcR8d1915'

describe('NPC 刚强怀', () => {
  it('每人都有刚强怀记录', () => {
    for (const key of Object.keys(R8D1915)) {
      const v = r8d1915Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1915Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1915)[0]
    const v = r8d1915Of(key)!
    v.text = '污染'
    expect(r8d1915Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1915Of(bad)).toBeNull()
      expect(r8d1915Line(bad)).toBe('')
      expect(r8d1915Level(bad)).toBe(0)
      expect(isR8D1915(bad)).toBe(false)
    }
  })

  it('r8d1915Ids 与表键一致', () => {
    expect(r8d1915Ids()).toEqual(Object.keys(R8D1915))
  })

  it('r8d1915Level / isR8D1915 一致', () => {
    for (const key of Object.keys(R8D1915)) expect(r8d1915Level(key)).toBe(r8d1915Of(key)!.level)
    const hit = Object.keys(R8D1915).find((k) => r8d1915Level(k) >= 5)!
    expect(isR8D1915(hit)).toBe(true)
    expect(isR8D1915('nope')).toBe(false)
  })

  it('r8d1915Line 含文字', () => {
    const key = Object.keys(R8D1915)[0]
    expect(r8d1915Line(key)).toContain(r8d1915Of(key)!.text)
  })
})
