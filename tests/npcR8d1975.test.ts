import { describe, it, expect } from 'vitest'
import { R8D1975, r8d1975Of, r8d1975Line, r8d1975Level, isR8D1975, r8d1975Ids } from '../shared/social/npcR8d1975'

describe('NPC 豪放怀', () => {
  it('每人都有豪放怀记录', () => {
    for (const key of Object.keys(R8D1975)) {
      const v = r8d1975Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1975Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1975)[0]
    const v = r8d1975Of(key)!
    v.text = '污染'
    expect(r8d1975Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1975Of(bad)).toBeNull()
      expect(r8d1975Line(bad)).toBe('')
      expect(r8d1975Level(bad)).toBe(0)
      expect(isR8D1975(bad)).toBe(false)
    }
  })

  it('r8d1975Ids 与表键一致', () => {
    expect(r8d1975Ids()).toEqual(Object.keys(R8D1975))
  })

  it('r8d1975Level / isR8D1975 一致', () => {
    for (const key of Object.keys(R8D1975)) expect(r8d1975Level(key)).toBe(r8d1975Of(key)!.level)
    const hit = Object.keys(R8D1975).find((k) => r8d1975Level(k) >= 5)!
    expect(isR8D1975(hit)).toBe(true)
    expect(isR8D1975('nope')).toBe(false)
  })

  it('r8d1975Line 含文字', () => {
    const key = Object.keys(R8D1975)[0]
    expect(r8d1975Line(key)).toContain(r8d1975Of(key)!.text)
  })
})
