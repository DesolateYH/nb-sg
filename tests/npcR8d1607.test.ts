import { describe, it, expect } from 'vitest'
import { R8D1607, r8d1607Of, r8d1607Line, r8d1607Level, isR8D1607, r8d1607Ids } from '../shared/social/npcR8d1607'

describe('NPC 坚毅识', () => {
  it('每人都有坚毅识记录', () => {
    for (const key of Object.keys(R8D1607)) {
      const v = r8d1607Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1607Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1607)[0]
    const v = r8d1607Of(key)!
    v.text = '污染'
    expect(r8d1607Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1607Of(bad)).toBeNull()
      expect(r8d1607Line(bad)).toBe('')
      expect(r8d1607Level(bad)).toBe(0)
      expect(isR8D1607(bad)).toBe(false)
    }
  })

  it('r8d1607Ids 与表键一致', () => {
    expect(r8d1607Ids()).toEqual(Object.keys(R8D1607))
  })

  it('r8d1607Level / isR8D1607 一致', () => {
    for (const key of Object.keys(R8D1607)) expect(r8d1607Level(key)).toBe(r8d1607Of(key)!.level)
    const hit = Object.keys(R8D1607).find((k) => r8d1607Level(k) >= 2)!
    expect(isR8D1607(hit)).toBe(true)
    expect(isR8D1607('nope')).toBe(false)
  })

  it('r8d1607Line 含文字', () => {
    const key = Object.keys(R8D1607)[0]
    expect(r8d1607Line(key)).toContain(r8d1607Of(key)!.text)
  })
})
