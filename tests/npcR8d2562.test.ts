import { describe, it, expect } from 'vitest'
import { R8D2562, r8d2562Of, r8d2562Line, r8d2562Level, isR8D2562, r8d2562Ids } from '../shared/social/npcR8d2562'

describe('NPC 诙谐锐', () => {
  it('每人都有诙谐锐记录', () => {
    for (const key of Object.keys(R8D2562)) {
      const v = r8d2562Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2562Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2562)[0]
    const v = r8d2562Of(key)!
    v.text = '污染'
    expect(r8d2562Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2562Of(bad)).toBeNull()
      expect(r8d2562Line(bad)).toBe('')
      expect(r8d2562Level(bad)).toBe(0)
      expect(isR8D2562(bad)).toBe(false)
    }
  })

  it('r8d2562Ids 与表键一致', () => {
    expect(r8d2562Ids()).toEqual(Object.keys(R8D2562))
  })

  it('r8d2562Level / isR8D2562 一致', () => {
    for (const key of Object.keys(R8D2562)) expect(r8d2562Level(key)).toBe(r8d2562Of(key)!.level)
    const hit = Object.keys(R8D2562).find((k) => r8d2562Level(k) >= 2)!
    expect(isR8D2562(hit)).toBe(true)
    expect(isR8D2562('nope')).toBe(false)
  })

  it('r8d2562Line 含文字', () => {
    const key = Object.keys(R8D2562)[0]
    expect(r8d2562Line(key)).toContain(r8d2562Of(key)!.text)
  })
})
