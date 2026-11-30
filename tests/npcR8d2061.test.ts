import { describe, it, expect } from 'vitest'
import { R8D2061, r8d2061Of, r8d2061Line, r8d2061Level, isR8D2061, r8d2061Ids } from '../shared/social/npcR8d2061'

describe('NPC 幽默风', () => {
  it('每人都有幽默风记录', () => {
    for (const key of Object.keys(R8D2061)) {
      const v = r8d2061Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2061Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2061)[0]
    const v = r8d2061Of(key)!
    v.text = '污染'
    expect(r8d2061Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2061Of(bad)).toBeNull()
      expect(r8d2061Line(bad)).toBe('')
      expect(r8d2061Level(bad)).toBe(0)
      expect(isR8D2061(bad)).toBe(false)
    }
  })

  it('r8d2061Ids 与表键一致', () => {
    expect(r8d2061Ids()).toEqual(Object.keys(R8D2061))
  })

  it('r8d2061Level / isR8D2061 一致', () => {
    for (const key of Object.keys(R8D2061)) expect(r8d2061Level(key)).toBe(r8d2061Of(key)!.level)
    const hit = Object.keys(R8D2061).find((k) => r8d2061Level(k) >= 1)!
    expect(isR8D2061(hit)).toBe(true)
    expect(isR8D2061('nope')).toBe(false)
  })

  it('r8d2061Line 含文字', () => {
    const key = Object.keys(R8D2061)[0]
    expect(r8d2061Line(key)).toContain(r8d2061Of(key)!.text)
  })
})
