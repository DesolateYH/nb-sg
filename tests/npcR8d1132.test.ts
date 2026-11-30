import { describe, it, expect } from 'vitest'
import { R8D1132, r8d1132Of, r8d1132Line, r8d1132Level, isR8D1132, r8d1132Ids } from '../shared/social/npcR8d1132'

describe('NPC 热情情', () => {
  it('每人都有热情情记录', () => {
    for (const key of Object.keys(R8D1132)) {
      const v = r8d1132Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1132Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1132)[0]
    const v = r8d1132Of(key)!
    v.text = '污染'
    expect(r8d1132Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1132Of(bad)).toBeNull()
      expect(r8d1132Line(bad)).toBe('')
      expect(r8d1132Level(bad)).toBe(0)
      expect(isR8D1132(bad)).toBe(false)
    }
  })

  it('r8d1132Ids 与表键一致', () => {
    expect(r8d1132Ids()).toEqual(Object.keys(R8D1132))
  })

  it('r8d1132Level / isR8D1132 一致', () => {
    for (const key of Object.keys(R8D1132)) expect(r8d1132Level(key)).toBe(r8d1132Of(key)!.level)
    const hit = Object.keys(R8D1132).find((k) => r8d1132Level(k) >= 2)!
    expect(isR8D1132(hit)).toBe(true)
    expect(isR8D1132('nope')).toBe(false)
  })

  it('r8d1132Line 含文字', () => {
    const key = Object.keys(R8D1132)[0]
    expect(r8d1132Line(key)).toContain(r8d1132Of(key)!.text)
  })
})
