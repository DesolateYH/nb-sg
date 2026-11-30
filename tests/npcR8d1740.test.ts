import { describe, it, expect } from 'vitest'
import { R8D1740, r8d1740Of, r8d1740Line, r8d1740Level, isR8D1740, r8d1740Ids } from '../shared/social/npcR8d1740'

describe('NPC 亲切品', () => {
  it('每人都有亲切品记录', () => {
    for (const key of Object.keys(R8D1740)) {
      const v = r8d1740Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1740Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1740)[0]
    const v = r8d1740Of(key)!
    v.text = '污染'
    expect(r8d1740Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1740Of(bad)).toBeNull()
      expect(r8d1740Line(bad)).toBe('')
      expect(r8d1740Level(bad)).toBe(0)
      expect(isR8D1740(bad)).toBe(false)
    }
  })

  it('r8d1740Ids 与表键一致', () => {
    expect(r8d1740Ids()).toEqual(Object.keys(R8D1740))
  })

  it('r8d1740Level / isR8D1740 一致', () => {
    for (const key of Object.keys(R8D1740)) expect(r8d1740Level(key)).toBe(r8d1740Of(key)!.level)
    const hit = Object.keys(R8D1740).find((k) => r8d1740Level(k) >= 5)!
    expect(isR8D1740(hit)).toBe(true)
    expect(isR8D1740('nope')).toBe(false)
  })

  it('r8d1740Line 含文字', () => {
    const key = Object.keys(R8D1740)[0]
    expect(r8d1740Line(key)).toContain(r8d1740Of(key)!.text)
  })
})
