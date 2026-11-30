import { describe, it, expect } from 'vitest'
import { R8D1258, r8d1258Of, r8d1258Line, r8d1258Level, isR8D1258, r8d1258Ids } from '../shared/social/npcR8d1258'

describe('NPC 善良意', () => {
  it('每人都有善良意记录', () => {
    for (const key of Object.keys(R8D1258)) {
      const v = r8d1258Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1258Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1258)[0]
    const v = r8d1258Of(key)!
    v.text = '污染'
    expect(r8d1258Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1258Of(bad)).toBeNull()
      expect(r8d1258Line(bad)).toBe('')
      expect(r8d1258Level(bad)).toBe(0)
      expect(isR8D1258(bad)).toBe(false)
    }
  })

  it('r8d1258Ids 与表键一致', () => {
    expect(r8d1258Ids()).toEqual(Object.keys(R8D1258))
  })

  it('r8d1258Level / isR8D1258 一致', () => {
    for (const key of Object.keys(R8D1258)) expect(r8d1258Level(key)).toBe(r8d1258Of(key)!.level)
    const hit = Object.keys(R8D1258).find((k) => r8d1258Level(k) >= 3)!
    expect(isR8D1258(hit)).toBe(true)
    expect(isR8D1258('nope')).toBe(false)
  })

  it('r8d1258Line 含文字', () => {
    const key = Object.keys(R8D1258)[0]
    expect(r8d1258Line(key)).toContain(r8d1258Of(key)!.text)
  })
})
