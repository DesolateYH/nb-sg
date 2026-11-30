import { describe, it, expect } from 'vitest'
import { R8D1657, r8d1657Of, r8d1657Line, r8d1657Level, isR8D1657, r8d1657Ids } from '../shared/social/npcR8d1657'

describe('NPC 慈悲识', () => {
  it('每人都有慈悲识记录', () => {
    for (const key of Object.keys(R8D1657)) {
      const v = r8d1657Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1657Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1657)[0]
    const v = r8d1657Of(key)!
    v.text = '污染'
    expect(r8d1657Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1657Of(bad)).toBeNull()
      expect(r8d1657Line(bad)).toBe('')
      expect(r8d1657Level(bad)).toBe(0)
      expect(isR8D1657(bad)).toBe(false)
    }
  })

  it('r8d1657Ids 与表键一致', () => {
    expect(r8d1657Ids()).toEqual(Object.keys(R8D1657))
  })

  it('r8d1657Level / isR8D1657 一致', () => {
    for (const key of Object.keys(R8D1657)) expect(r8d1657Level(key)).toBe(r8d1657Of(key)!.level)
    const hit = Object.keys(R8D1657).find((k) => r8d1657Level(k) >= 2)!
    expect(isR8D1657(hit)).toBe(true)
    expect(isR8D1657('nope')).toBe(false)
  })

  it('r8d1657Line 含文字', () => {
    const key = Object.keys(R8D1657)[0]
    expect(r8d1657Line(key)).toContain(r8d1657Of(key)!.text)
  })
})
