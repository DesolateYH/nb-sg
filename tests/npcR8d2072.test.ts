import { describe, it, expect } from 'vitest'
import { R8D2072, r8d2072Of, r8d2072Line, r8d2072Level, isR8D2072, r8d2072Ids } from '../shared/social/npcR8d2072'

describe('NPC 豪爽风', () => {
  it('每人都有豪爽风记录', () => {
    for (const key of Object.keys(R8D2072)) {
      const v = r8d2072Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2072Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2072)[0]
    const v = r8d2072Of(key)!
    v.text = '污染'
    expect(r8d2072Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2072Of(bad)).toBeNull()
      expect(r8d2072Line(bad)).toBe('')
      expect(r8d2072Level(bad)).toBe(0)
      expect(isR8D2072(bad)).toBe(false)
    }
  })

  it('r8d2072Ids 与表键一致', () => {
    expect(r8d2072Ids()).toEqual(Object.keys(R8D2072))
  })

  it('r8d2072Level / isR8D2072 一致', () => {
    for (const key of Object.keys(R8D2072)) expect(r8d2072Level(key)).toBe(r8d2072Of(key)!.level)
    const hit = Object.keys(R8D2072).find((k) => r8d2072Level(k) >= 2)!
    expect(isR8D2072(hit)).toBe(true)
    expect(isR8D2072('nope')).toBe(false)
  })

  it('r8d2072Line 含文字', () => {
    const key = Object.keys(R8D2072)[0]
    expect(r8d2072Line(key)).toContain(r8d2072Of(key)!.text)
  })
})
