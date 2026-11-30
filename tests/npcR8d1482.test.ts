import { describe, it, expect } from 'vitest'
import { R8D1482, r8d1482Of, r8d1482Line, r8d1482Level, isR8D1482, r8d1482Ids } from '../shared/social/npcR8d1482'

describe('NPC 周到思', () => {
  it('每人都有周到思记录', () => {
    for (const key of Object.keys(R8D1482)) {
      const v = r8d1482Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1482Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1482)[0]
    const v = r8d1482Of(key)!
    v.text = '污染'
    expect(r8d1482Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1482Of(bad)).toBeNull()
      expect(r8d1482Line(bad)).toBe('')
      expect(r8d1482Level(bad)).toBe(0)
      expect(isR8D1482(bad)).toBe(false)
    }
  })

  it('r8d1482Ids 与表键一致', () => {
    expect(r8d1482Ids()).toEqual(Object.keys(R8D1482))
  })

  it('r8d1482Level / isR8D1482 一致', () => {
    for (const key of Object.keys(R8D1482)) expect(r8d1482Level(key)).toBe(r8d1482Of(key)!.level)
    const hit = Object.keys(R8D1482).find((k) => r8d1482Level(k) >= 2)!
    expect(isR8D1482(hit)).toBe(true)
    expect(isR8D1482('nope')).toBe(false)
  })

  it('r8d1482Line 含文字', () => {
    const key = Object.keys(R8D1482)[0]
    expect(r8d1482Line(key)).toContain(r8d1482Of(key)!.text)
  })
})
