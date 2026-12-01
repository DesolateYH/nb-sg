import { describe, it, expect } from 'vitest'
import { R8D2672, r8d2672Of, r8d2672Line, r8d2672Level, isR8D2672, r8d2672Ids } from '../shared/social/npcR8d2672'

describe('NPC 豪爽韧', () => {
  it('每人都有豪爽韧记录', () => {
    for (const key of Object.keys(R8D2672)) {
      const v = r8d2672Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2672Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2672)[0]
    const v = r8d2672Of(key)!
    v.text = '污染'
    expect(r8d2672Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2672Of(bad)).toBeNull()
      expect(r8d2672Line(bad)).toBe('')
      expect(r8d2672Level(bad)).toBe(0)
      expect(isR8D2672(bad)).toBe(false)
    }
  })

  it('r8d2672Ids 与表键一致', () => {
    expect(r8d2672Ids()).toEqual(Object.keys(R8D2672))
  })

  it('r8d2672Level / isR8D2672 一致', () => {
    for (const key of Object.keys(R8D2672)) expect(r8d2672Level(key)).toBe(r8d2672Of(key)!.level)
    const hit = Object.keys(R8D2672).find((k) => r8d2672Level(k) >= 2)!
    expect(isR8D2672(hit)).toBe(true)
    expect(isR8D2672('nope')).toBe(false)
  })

  it('r8d2672Line 含文字', () => {
    const key = Object.keys(R8D2672)[0]
    expect(r8d2672Line(key)).toContain(r8d2672Of(key)!.text)
  })
})
