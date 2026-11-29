import { describe, it, expect } from 'vitest'
import { R8D0672, r8d0672Of, r8d0672Line, r8d0672Level, isR8D0672, r8d0672Ids } from '../shared/social/npcR8d0672'

describe('NPC 豪爽韵', () => {
  it('每人都有豪爽韵记录', () => {
    for (const key of Object.keys(R8D0672)) {
      const v = r8d0672Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0672Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0672)[0]
    const v = r8d0672Of(key)!
    v.text = '污染'
    expect(r8d0672Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0672Of(bad)).toBeNull()
      expect(r8d0672Line(bad)).toBe('')
      expect(r8d0672Level(bad)).toBe(0)
      expect(isR8D0672(bad)).toBe(false)
    }
  })

  it('r8d0672Ids 与表键一致', () => {
    expect(r8d0672Ids()).toEqual(Object.keys(R8D0672))
  })

  it('r8d0672Level / isR8D0672 一致', () => {
    for (const key of Object.keys(R8D0672)) expect(r8d0672Level(key)).toBe(r8d0672Of(key)!.level)
    const hit = Object.keys(R8D0672).find((k) => r8d0672Level(k) >= 2)!
    expect(isR8D0672(hit)).toBe(true)
    expect(isR8D0672('nope')).toBe(false)
  })

  it('r8d0672Line 含文字', () => {
    const key = Object.keys(R8D0672)[0]
    expect(r8d0672Line(key)).toContain(r8d0672Of(key)!.text)
  })
})
