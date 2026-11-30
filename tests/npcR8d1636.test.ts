import { describe, it, expect } from 'vitest'
import { R8D1636, r8d1636Of, r8d1636Line, r8d1636Level, isR8D1636, r8d1636Ids } from '../shared/social/npcR8d1636'

describe('NPC 大度识', () => {
  it('每人都有大度识记录', () => {
    for (const key of Object.keys(R8D1636)) {
      const v = r8d1636Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1636Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1636)[0]
    const v = r8d1636Of(key)!
    v.text = '污染'
    expect(r8d1636Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1636Of(bad)).toBeNull()
      expect(r8d1636Line(bad)).toBe('')
      expect(r8d1636Level(bad)).toBe(0)
      expect(isR8D1636(bad)).toBe(false)
    }
  })

  it('r8d1636Ids 与表键一致', () => {
    expect(r8d1636Ids()).toEqual(Object.keys(R8D1636))
  })

  it('r8d1636Level / isR8D1636 一致', () => {
    for (const key of Object.keys(R8D1636)) expect(r8d1636Level(key)).toBe(r8d1636Of(key)!.level)
    const hit = Object.keys(R8D1636).find((k) => r8d1636Level(k) >= 1)!
    expect(isR8D1636(hit)).toBe(true)
    expect(isR8D1636('nope')).toBe(false)
  })

  it('r8d1636Line 含文字', () => {
    const key = Object.keys(R8D1636)[0]
    expect(r8d1636Line(key)).toContain(r8d1636Of(key)!.text)
  })
})
