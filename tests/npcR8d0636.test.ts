import { describe, it, expect } from 'vitest'
import { R8D0636, r8d0636Of, r8d0636Line, r8d0636Level, isR8D0636, r8d0636Ids } from '../shared/social/npcR8d0636'

describe('NPC 大度韵', () => {
  it('每人都有大度韵记录', () => {
    for (const key of Object.keys(R8D0636)) {
      const v = r8d0636Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0636Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0636)[0]
    const v = r8d0636Of(key)!
    v.text = '污染'
    expect(r8d0636Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0636Of(bad)).toBeNull()
      expect(r8d0636Line(bad)).toBe('')
      expect(r8d0636Level(bad)).toBe(0)
      expect(isR8D0636(bad)).toBe(false)
    }
  })

  it('r8d0636Ids 与表键一致', () => {
    expect(r8d0636Ids()).toEqual(Object.keys(R8D0636))
  })

  it('r8d0636Level / isR8D0636 一致', () => {
    for (const key of Object.keys(R8D0636)) expect(r8d0636Level(key)).toBe(r8d0636Of(key)!.level)
    const hit = Object.keys(R8D0636).find((k) => r8d0636Level(k) >= 1)!
    expect(isR8D0636(hit)).toBe(true)
    expect(isR8D0636('nope')).toBe(false)
  })

  it('r8d0636Line 含文字', () => {
    const key = Object.keys(R8D0636)[0]
    expect(r8d0636Line(key)).toContain(r8d0636Of(key)!.text)
  })
})
