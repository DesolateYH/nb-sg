import { describe, it, expect } from 'vitest'
import { R8D0562, r8d0562Of, r8d0562Line, r8d0562Level, isR8D0562, r8d0562Ids } from '../shared/social/npcR8d0562'

describe('NPC 诙谐神', () => {
  it('每人都有诙谐神记录', () => {
    for (const key of Object.keys(R8D0562)) {
      const v = r8d0562Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0562Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0562)[0]
    const v = r8d0562Of(key)!
    v.text = '污染'
    expect(r8d0562Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0562Of(bad)).toBeNull()
      expect(r8d0562Line(bad)).toBe('')
      expect(r8d0562Level(bad)).toBe(0)
      expect(isR8D0562(bad)).toBe(false)
    }
  })

  it('r8d0562Ids 与表键一致', () => {
    expect(r8d0562Ids()).toEqual(Object.keys(R8D0562))
  })

  it('r8d0562Level / isR8D0562 一致', () => {
    for (const key of Object.keys(R8D0562)) expect(r8d0562Level(key)).toBe(r8d0562Of(key)!.level)
    const hit = Object.keys(R8D0562).find((k) => r8d0562Level(k) >= 2)!
    expect(isR8D0562(hit)).toBe(true)
    expect(isR8D0562('nope')).toBe(false)
  })

  it('r8d0562Line 含文字', () => {
    const key = Object.keys(R8D0562)[0]
    expect(r8d0562Line(key)).toContain(r8d0562Of(key)!.text)
  })
})
