import { describe, it, expect } from 'vitest'
import { R8D0061, r8d0061Of, r8d0061Line, r8d0061Level, isR8D0061, r8d0061Ids } from '../shared/social/npcR8d0061'

describe('NPC 幽默度', () => {
  it('每人都有幽默度记录', () => {
    for (const key of Object.keys(R8D0061)) {
      const v = r8d0061Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0061Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0061)[0]
    const v = r8d0061Of(key)!
    v.text = '污染'
    expect(r8d0061Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0061Of(bad)).toBeNull()
      expect(r8d0061Line(bad)).toBe('')
      expect(r8d0061Level(bad)).toBe(0)
      expect(isR8D0061(bad)).toBe(false)
    }
  })

  it('r8d0061Ids 与表键一致', () => {
    expect(r8d0061Ids()).toEqual(Object.keys(R8D0061))
  })

  it('r8d0061Level / isR8D0061 一致', () => {
    for (const key of Object.keys(R8D0061)) expect(r8d0061Level(key)).toBe(r8d0061Of(key)!.level)
    const hit = Object.keys(R8D0061).find((k) => r8d0061Level(k) >= 1)!
    expect(isR8D0061(hit)).toBe(true)
    expect(isR8D0061('nope')).toBe(false)
  })

  it('r8d0061Line 含文字', () => {
    const key = Object.keys(R8D0061)[0]
    expect(r8d0061Line(key)).toContain(r8d0061Of(key)!.text)
  })
})
