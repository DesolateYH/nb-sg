import { describe, it, expect } from 'vitest'
import { R8D0607, r8d0607Of, r8d0607Line, r8d0607Level, isR8D0607, r8d0607Ids } from '../shared/social/npcR8d0607'

describe('NPC 坚毅韵', () => {
  it('每人都有坚毅韵记录', () => {
    for (const key of Object.keys(R8D0607)) {
      const v = r8d0607Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0607Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0607)[0]
    const v = r8d0607Of(key)!
    v.text = '污染'
    expect(r8d0607Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0607Of(bad)).toBeNull()
      expect(r8d0607Line(bad)).toBe('')
      expect(r8d0607Level(bad)).toBe(0)
      expect(isR8D0607(bad)).toBe(false)
    }
  })

  it('r8d0607Ids 与表键一致', () => {
    expect(r8d0607Ids()).toEqual(Object.keys(R8D0607))
  })

  it('r8d0607Level / isR8D0607 一致', () => {
    for (const key of Object.keys(R8D0607)) expect(r8d0607Level(key)).toBe(r8d0607Of(key)!.level)
    const hit = Object.keys(R8D0607).find((k) => r8d0607Level(k) >= 2)!
    expect(isR8D0607(hit)).toBe(true)
    expect(isR8D0607('nope')).toBe(false)
  })

  it('r8d0607Line 含文字', () => {
    const key = Object.keys(R8D0607)[0]
    expect(r8d0607Line(key)).toContain(r8d0607Of(key)!.text)
  })
})
