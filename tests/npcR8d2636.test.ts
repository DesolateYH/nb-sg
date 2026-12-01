import { describe, it, expect } from 'vitest'
import { R8D2636, r8d2636Of, r8d2636Line, r8d2636Level, isR8D2636, r8d2636Ids } from '../shared/social/npcR8d2636'

describe('NPC 大度韧', () => {
  it('每人都有大度韧记录', () => {
    for (const key of Object.keys(R8D2636)) {
      const v = r8d2636Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2636Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2636)[0]
    const v = r8d2636Of(key)!
    v.text = '污染'
    expect(r8d2636Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2636Of(bad)).toBeNull()
      expect(r8d2636Line(bad)).toBe('')
      expect(r8d2636Level(bad)).toBe(0)
      expect(isR8D2636(bad)).toBe(false)
    }
  })

  it('r8d2636Ids 与表键一致', () => {
    expect(r8d2636Ids()).toEqual(Object.keys(R8D2636))
  })

  it('r8d2636Level / isR8D2636 一致', () => {
    for (const key of Object.keys(R8D2636)) expect(r8d2636Level(key)).toBe(r8d2636Of(key)!.level)
    const hit = Object.keys(R8D2636).find((k) => r8d2636Level(k) >= 1)!
    expect(isR8D2636(hit)).toBe(true)
    expect(isR8D2636('nope')).toBe(false)
  })

  it('r8d2636Line 含文字', () => {
    const key = Object.keys(R8D2636)[0]
    expect(r8d2636Line(key)).toContain(r8d2636Of(key)!.text)
  })
})
