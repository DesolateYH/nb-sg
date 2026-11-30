import { describe, it, expect } from 'vitest'
import { R8D1736, r8d1736Of, r8d1736Line, r8d1736Level, isR8D1736, r8d1736Ids } from '../shared/social/npcR8d1736'

describe('NPC 大度品', () => {
  it('每人都有大度品记录', () => {
    for (const key of Object.keys(R8D1736)) {
      const v = r8d1736Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1736Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1736)[0]
    const v = r8d1736Of(key)!
    v.text = '污染'
    expect(r8d1736Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1736Of(bad)).toBeNull()
      expect(r8d1736Line(bad)).toBe('')
      expect(r8d1736Level(bad)).toBe(0)
      expect(isR8D1736(bad)).toBe(false)
    }
  })

  it('r8d1736Ids 与表键一致', () => {
    expect(r8d1736Ids()).toEqual(Object.keys(R8D1736))
  })

  it('r8d1736Level / isR8D1736 一致', () => {
    for (const key of Object.keys(R8D1736)) expect(r8d1736Level(key)).toBe(r8d1736Of(key)!.level)
    const hit = Object.keys(R8D1736).find((k) => r8d1736Level(k) >= 1)!
    expect(isR8D1736(hit)).toBe(true)
    expect(isR8D1736('nope')).toBe(false)
  })

  it('r8d1736Line 含文字', () => {
    const key = Object.keys(R8D1736)[0]
    expect(r8d1736Line(key)).toContain(r8d1736Of(key)!.text)
  })
})
