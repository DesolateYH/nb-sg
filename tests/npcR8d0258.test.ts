import { describe, it, expect } from 'vitest'
import { R8D0258, r8d0258Of, r8d0258Line, r8d0258Level, isR8D0258, r8d0258Ids } from '../shared/social/npcR8d0258'

describe('NPC 善良性', () => {
  it('每人都有善良性记录', () => {
    for (const key of Object.keys(R8D0258)) {
      const v = r8d0258Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0258Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0258)[0]
    const v = r8d0258Of(key)!
    v.text = '污染'
    expect(r8d0258Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0258Of(bad)).toBeNull()
      expect(r8d0258Line(bad)).toBe('')
      expect(r8d0258Level(bad)).toBe(0)
      expect(isR8D0258(bad)).toBe(false)
    }
  })

  it('r8d0258Ids 与表键一致', () => {
    expect(r8d0258Ids()).toEqual(Object.keys(R8D0258))
  })

  it('r8d0258Level / isR8D0258 一致', () => {
    for (const key of Object.keys(R8D0258)) expect(r8d0258Level(key)).toBe(r8d0258Of(key)!.level)
    const hit = Object.keys(R8D0258).find((k) => r8d0258Level(k) >= 3)!
    expect(isR8D0258(hit)).toBe(true)
    expect(isR8D0258('nope')).toBe(false)
  })

  it('r8d0258Line 含文字', () => {
    const key = Object.keys(R8D0258)[0]
    expect(r8d0258Line(key)).toContain(r8d0258Of(key)!.text)
  })
})
