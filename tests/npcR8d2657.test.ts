import { describe, it, expect } from 'vitest'
import { R8D2657, r8d2657Of, r8d2657Line, r8d2657Level, isR8D2657, r8d2657Ids } from '../shared/social/npcR8d2657'

describe('NPC 慈悲韧', () => {
  it('每人都有慈悲韧记录', () => {
    for (const key of Object.keys(R8D2657)) {
      const v = r8d2657Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2657Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2657)[0]
    const v = r8d2657Of(key)!
    v.text = '污染'
    expect(r8d2657Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2657Of(bad)).toBeNull()
      expect(r8d2657Line(bad)).toBe('')
      expect(r8d2657Level(bad)).toBe(0)
      expect(isR8D2657(bad)).toBe(false)
    }
  })

  it('r8d2657Ids 与表键一致', () => {
    expect(r8d2657Ids()).toEqual(Object.keys(R8D2657))
  })

  it('r8d2657Level / isR8D2657 一致', () => {
    for (const key of Object.keys(R8D2657)) expect(r8d2657Level(key)).toBe(r8d2657Of(key)!.level)
    const hit = Object.keys(R8D2657).find((k) => r8d2657Level(k) >= 2)!
    expect(isR8D2657(hit)).toBe(true)
    expect(isR8D2657('nope')).toBe(false)
  })

  it('r8d2657Line 含文字', () => {
    const key = Object.keys(R8D2657)[0]
    expect(r8d2657Line(key)).toContain(r8d2657Of(key)!.text)
  })
})
