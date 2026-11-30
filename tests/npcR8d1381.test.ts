import { describe, it, expect } from 'vitest'
import { R8D1381, r8d1381Of, r8d1381Line, r8d1381Level, isR8D1381, r8d1381Ids } from '../shared/social/npcR8d1381'

describe('NPC 体贴念', () => {
  it('每人都有体贴念记录', () => {
    for (const key of Object.keys(R8D1381)) {
      const v = r8d1381Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1381Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1381)[0]
    const v = r8d1381Of(key)!
    v.text = '污染'
    expect(r8d1381Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1381Of(bad)).toBeNull()
      expect(r8d1381Line(bad)).toBe('')
      expect(r8d1381Level(bad)).toBe(0)
      expect(isR8D1381(bad)).toBe(false)
    }
  })

  it('r8d1381Ids 与表键一致', () => {
    expect(r8d1381Ids()).toEqual(Object.keys(R8D1381))
  })

  it('r8d1381Level / isR8D1381 一致', () => {
    for (const key of Object.keys(R8D1381)) expect(r8d1381Level(key)).toBe(r8d1381Of(key)!.level)
    const hit = Object.keys(R8D1381).find((k) => r8d1381Level(k) >= 1)!
    expect(isR8D1381(hit)).toBe(true)
    expect(isR8D1381('nope')).toBe(false)
  })

  it('r8d1381Line 含文字', () => {
    const key = Object.keys(R8D1381)[0]
    expect(r8d1381Line(key)).toContain(r8d1381Of(key)!.text)
  })
})
