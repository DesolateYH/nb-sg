import { describe, it, expect } from 'vitest'
import { R8D1734, r8d1734Of, r8d1734Line, r8d1734Level, isR8D1734, r8d1734Ids } from '../shared/social/npcR8d1734'

describe('NPC 乐观品', () => {
  it('每人都有乐观品记录', () => {
    for (const key of Object.keys(R8D1734)) {
      const v = r8d1734Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1734Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1734)[0]
    const v = r8d1734Of(key)!
    v.text = '污染'
    expect(r8d1734Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1734Of(bad)).toBeNull()
      expect(r8d1734Line(bad)).toBe('')
      expect(r8d1734Level(bad)).toBe(0)
      expect(isR8D1734(bad)).toBe(false)
    }
  })

  it('r8d1734Ids 与表键一致', () => {
    expect(r8d1734Ids()).toEqual(Object.keys(R8D1734))
  })

  it('r8d1734Level / isR8D1734 一致', () => {
    for (const key of Object.keys(R8D1734)) expect(r8d1734Level(key)).toBe(r8d1734Of(key)!.level)
    const hit = Object.keys(R8D1734).find((k) => r8d1734Level(k) >= 4)!
    expect(isR8D1734(hit)).toBe(true)
    expect(isR8D1734('nope')).toBe(false)
  })

  it('r8d1734Line 含文字', () => {
    const key = Object.keys(R8D1734)[0]
    expect(r8d1734Line(key)).toContain(r8d1734Of(key)!.text)
  })
})
