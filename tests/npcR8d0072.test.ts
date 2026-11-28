import { describe, it, expect } from 'vitest'
import { R8D0072, r8d0072Of, r8d0072Line, r8d0072Level, isR8D0072, r8d0072Ids } from '../shared/social/npcR8d0072'

describe('NPC 豪爽度', () => {
  it('每人都有豪爽度记录', () => {
    for (const key of Object.keys(R8D0072)) {
      const v = r8d0072Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0072Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0072)[0]
    const v = r8d0072Of(key)!
    v.text = '污染'
    expect(r8d0072Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0072Of(bad)).toBeNull()
      expect(r8d0072Line(bad)).toBe('')
      expect(r8d0072Level(bad)).toBe(0)
      expect(isR8D0072(bad)).toBe(false)
    }
  })

  it('r8d0072Ids 与表键一致', () => {
    expect(r8d0072Ids()).toEqual(Object.keys(R8D0072))
  })

  it('r8d0072Level / isR8D0072 一致', () => {
    for (const key of Object.keys(R8D0072)) expect(r8d0072Level(key)).toBe(r8d0072Of(key)!.level)
    const hit = Object.keys(R8D0072).find((k) => r8d0072Level(k) >= 2)!
    expect(isR8D0072(hit)).toBe(true)
    expect(isR8D0072('nope')).toBe(false)
  })

  it('r8d0072Line 含文字', () => {
    const key = Object.keys(R8D0072)[0]
    expect(r8d0072Line(key)).toContain(r8d0072Of(key)!.text)
  })
})
