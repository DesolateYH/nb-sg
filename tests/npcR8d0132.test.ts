import { describe, it, expect } from 'vitest'
import { R8D0132, r8d0132Of, r8d0132Line, r8d0132Level, isR8D0132, r8d0132Ids } from '../shared/social/npcR8d0132'

describe('NPC 热情感', () => {
  it('每人都有热情感记录', () => {
    for (const key of Object.keys(R8D0132)) {
      const v = r8d0132Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0132Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0132)[0]
    const v = r8d0132Of(key)!
    v.text = '污染'
    expect(r8d0132Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0132Of(bad)).toBeNull()
      expect(r8d0132Line(bad)).toBe('')
      expect(r8d0132Level(bad)).toBe(0)
      expect(isR8D0132(bad)).toBe(false)
    }
  })

  it('r8d0132Ids 与表键一致', () => {
    expect(r8d0132Ids()).toEqual(Object.keys(R8D0132))
  })

  it('r8d0132Level / isR8D0132 一致', () => {
    for (const key of Object.keys(R8D0132)) expect(r8d0132Level(key)).toBe(r8d0132Of(key)!.level)
    const hit = Object.keys(R8D0132).find((k) => r8d0132Level(k) >= 2)!
    expect(isR8D0132(hit)).toBe(true)
    expect(isR8D0132('nope')).toBe(false)
  })

  it('r8d0132Line 含文字', () => {
    const key = Object.keys(R8D0132)[0]
    expect(r8d0132Line(key)).toContain(r8d0132Of(key)!.text)
  })
})
