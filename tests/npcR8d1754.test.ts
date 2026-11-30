import { describe, it, expect } from 'vitest'
import { R8D1754, r8d1754Of, r8d1754Line, r8d1754Level, isR8D1754, r8d1754Ids } from '../shared/social/npcR8d1754'

describe('NPC 仗义品', () => {
  it('每人都有仗义品记录', () => {
    for (const key of Object.keys(R8D1754)) {
      const v = r8d1754Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1754Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1754)[0]
    const v = r8d1754Of(key)!
    v.text = '污染'
    expect(r8d1754Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1754Of(bad)).toBeNull()
      expect(r8d1754Line(bad)).toBe('')
      expect(r8d1754Level(bad)).toBe(0)
      expect(isR8D1754(bad)).toBe(false)
    }
  })

  it('r8d1754Ids 与表键一致', () => {
    expect(r8d1754Ids()).toEqual(Object.keys(R8D1754))
  })

  it('r8d1754Level / isR8D1754 一致', () => {
    for (const key of Object.keys(R8D1754)) expect(r8d1754Level(key)).toBe(r8d1754Of(key)!.level)
    const hit = Object.keys(R8D1754).find((k) => r8d1754Level(k) >= 4)!
    expect(isR8D1754(hit)).toBe(true)
    expect(isR8D1754('nope')).toBe(false)
  })

  it('r8d1754Line 含文字', () => {
    const key = Object.keys(R8D1754)[0]
    expect(r8d1754Line(key)).toContain(r8d1754Of(key)!.text)
  })
})
