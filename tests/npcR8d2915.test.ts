import { describe, it, expect } from 'vitest'
import { R8D2915, r8d2915Of, r8d2915Line, r8d2915Level, isR8D2915, r8d2915Ids } from '../shared/social/npcR8d2915'

describe('NPC 刚强穆', () => {
  it('每人都有刚强穆记录', () => {
    for (const key of Object.keys(R8D2915)) {
      const v = r8d2915Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2915Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2915)[0]
    const v = r8d2915Of(key)!
    v.text = '污染'
    expect(r8d2915Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2915Of(bad)).toBeNull()
      expect(r8d2915Line(bad)).toBe('')
      expect(r8d2915Level(bad)).toBe(0)
      expect(isR8D2915(bad)).toBe(false)
    }
  })

  it('r8d2915Ids 与表键一致', () => {
    expect(r8d2915Ids()).toEqual(Object.keys(R8D2915))
  })

  it('r8d2915Level / isR8D2915 一致', () => {
    for (const key of Object.keys(R8D2915)) expect(r8d2915Level(key)).toBe(r8d2915Of(key)!.level)
    const hit = Object.keys(R8D2915).find((k) => r8d2915Level(k) >= 5)!
    expect(isR8D2915(hit)).toBe(true)
    expect(isR8D2915('nope')).toBe(false)
  })

  it('r8d2915Line 含文字', () => {
    const key = Object.keys(R8D2915)[0]
    expect(r8d2915Line(key)).toContain(r8d2915Of(key)!.text)
  })
})
