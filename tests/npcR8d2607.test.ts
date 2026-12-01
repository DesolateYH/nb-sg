import { describe, it, expect } from 'vitest'
import { R8D2607, r8d2607Of, r8d2607Line, r8d2607Level, isR8D2607, r8d2607Ids } from '../shared/social/npcR8d2607'

describe('NPC 坚毅韧', () => {
  it('每人都有坚毅韧记录', () => {
    for (const key of Object.keys(R8D2607)) {
      const v = r8d2607Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2607Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2607)[0]
    const v = r8d2607Of(key)!
    v.text = '污染'
    expect(r8d2607Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2607Of(bad)).toBeNull()
      expect(r8d2607Line(bad)).toBe('')
      expect(r8d2607Level(bad)).toBe(0)
      expect(isR8D2607(bad)).toBe(false)
    }
  })

  it('r8d2607Ids 与表键一致', () => {
    expect(r8d2607Ids()).toEqual(Object.keys(R8D2607))
  })

  it('r8d2607Level / isR8D2607 一致', () => {
    for (const key of Object.keys(R8D2607)) expect(r8d2607Level(key)).toBe(r8d2607Of(key)!.level)
    const hit = Object.keys(R8D2607).find((k) => r8d2607Level(k) >= 2)!
    expect(isR8D2607(hit)).toBe(true)
    expect(isR8D2607('nope')).toBe(false)
  })

  it('r8d2607Line 含文字', () => {
    const key = Object.keys(R8D2607)[0]
    expect(r8d2607Line(key)).toContain(r8d2607Of(key)!.text)
  })
})
