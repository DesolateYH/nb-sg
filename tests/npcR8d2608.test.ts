import { describe, it, expect } from 'vitest'
import { R8D2608, r8d2608Of, r8d2608Line, r8d2608Level, isR8D2608, r8d2608Ids } from '../shared/social/npcR8d2608'

describe('NPC 沉稳韧', () => {
  it('每人都有沉稳韧记录', () => {
    for (const key of Object.keys(R8D2608)) {
      const v = r8d2608Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2608Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2608)[0]
    const v = r8d2608Of(key)!
    v.text = '污染'
    expect(r8d2608Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2608Of(bad)).toBeNull()
      expect(r8d2608Line(bad)).toBe('')
      expect(r8d2608Level(bad)).toBe(0)
      expect(isR8D2608(bad)).toBe(false)
    }
  })

  it('r8d2608Ids 与表键一致', () => {
    expect(r8d2608Ids()).toEqual(Object.keys(R8D2608))
  })

  it('r8d2608Level / isR8D2608 一致', () => {
    for (const key of Object.keys(R8D2608)) expect(r8d2608Level(key)).toBe(r8d2608Of(key)!.level)
    const hit = Object.keys(R8D2608).find((k) => r8d2608Level(k) >= 3)!
    expect(isR8D2608(hit)).toBe(true)
    expect(isR8D2608('nope')).toBe(false)
  })

  it('r8d2608Line 含文字', () => {
    const key = Object.keys(R8D2608)[0]
    expect(r8d2608Line(key)).toContain(r8d2608Of(key)!.text)
  })
})
