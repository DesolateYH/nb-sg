import { describe, it, expect } from 'vitest'
import { R8D2132, r8d2132Of, r8d2132Line, r8d2132Level, isR8D2132, r8d2132Ids } from '../shared/social/npcR8d2132'

describe('NPC 热情姿', () => {
  it('每人都有热情姿记录', () => {
    for (const key of Object.keys(R8D2132)) {
      const v = r8d2132Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2132Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2132)[0]
    const v = r8d2132Of(key)!
    v.text = '污染'
    expect(r8d2132Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2132Of(bad)).toBeNull()
      expect(r8d2132Line(bad)).toBe('')
      expect(r8d2132Level(bad)).toBe(0)
      expect(isR8D2132(bad)).toBe(false)
    }
  })

  it('r8d2132Ids 与表键一致', () => {
    expect(r8d2132Ids()).toEqual(Object.keys(R8D2132))
  })

  it('r8d2132Level / isR8D2132 一致', () => {
    for (const key of Object.keys(R8D2132)) expect(r8d2132Level(key)).toBe(r8d2132Of(key)!.level)
    const hit = Object.keys(R8D2132).find((k) => r8d2132Level(k) >= 2)!
    expect(isR8D2132(hit)).toBe(true)
    expect(isR8D2132('nope')).toBe(false)
  })

  it('r8d2132Line 含文字', () => {
    const key = Object.keys(R8D2132)[0]
    expect(r8d2132Line(key)).toContain(r8d2132Of(key)!.text)
  })
})
