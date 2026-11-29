import { describe, it, expect } from 'vitest'
import { R8D0915, r8d0915Of, r8d0915Line, r8d0915Level, isR8D0915, r8d0915Ids } from '../shared/social/npcR8d0915'

describe('NPC 刚强锋', () => {
  it('每人都有刚强锋记录', () => {
    for (const key of Object.keys(R8D0915)) {
      const v = r8d0915Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0915Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0915)[0]
    const v = r8d0915Of(key)!
    v.text = '污染'
    expect(r8d0915Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0915Of(bad)).toBeNull()
      expect(r8d0915Line(bad)).toBe('')
      expect(r8d0915Level(bad)).toBe(0)
      expect(isR8D0915(bad)).toBe(false)
    }
  })

  it('r8d0915Ids 与表键一致', () => {
    expect(r8d0915Ids()).toEqual(Object.keys(R8D0915))
  })

  it('r8d0915Level / isR8D0915 一致', () => {
    for (const key of Object.keys(R8D0915)) expect(r8d0915Level(key)).toBe(r8d0915Of(key)!.level)
    const hit = Object.keys(R8D0915).find((k) => r8d0915Level(k) >= 5)!
    expect(isR8D0915(hit)).toBe(true)
    expect(isR8D0915('nope')).toBe(false)
  })

  it('r8d0915Line 含文字', () => {
    const key = Object.keys(R8D0915)[0]
    expect(r8d0915Line(key)).toContain(r8d0915Of(key)!.text)
  })
})
