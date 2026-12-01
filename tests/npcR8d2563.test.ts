import { describe, it, expect } from 'vitest'
import { R8D2563, r8d2563Of, r8d2563Line, r8d2563Level, isR8D2563, r8d2563Ids } from '../shared/social/npcR8d2563'

describe('NPC 风趣锐', () => {
  it('每人都有风趣锐记录', () => {
    for (const key of Object.keys(R8D2563)) {
      const v = r8d2563Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2563Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2563)[0]
    const v = r8d2563Of(key)!
    v.text = '污染'
    expect(r8d2563Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2563Of(bad)).toBeNull()
      expect(r8d2563Line(bad)).toBe('')
      expect(r8d2563Level(bad)).toBe(0)
      expect(isR8D2563(bad)).toBe(false)
    }
  })

  it('r8d2563Ids 与表键一致', () => {
    expect(r8d2563Ids()).toEqual(Object.keys(R8D2563))
  })

  it('r8d2563Level / isR8D2563 一致', () => {
    for (const key of Object.keys(R8D2563)) expect(r8d2563Level(key)).toBe(r8d2563Of(key)!.level)
    const hit = Object.keys(R8D2563).find((k) => r8d2563Level(k) >= 3)!
    expect(isR8D2563(hit)).toBe(true)
    expect(isR8D2563('nope')).toBe(false)
  })

  it('r8d2563Line 含文字', () => {
    const key = Object.keys(R8D2563)[0]
    expect(r8d2563Line(key)).toContain(r8d2563Of(key)!.text)
  })
})
