import { describe, it, expect } from 'vitest'
import { R8D0754, r8d0754Of, r8d0754Line, r8d0754Level, isR8D0754, r8d0754Ids } from '../shared/social/npcR8d0754'

describe('NPC 仗义骨', () => {
  it('每人都有仗义骨记录', () => {
    for (const key of Object.keys(R8D0754)) {
      const v = r8d0754Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0754Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0754)[0]
    const v = r8d0754Of(key)!
    v.text = '污染'
    expect(r8d0754Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0754Of(bad)).toBeNull()
      expect(r8d0754Line(bad)).toBe('')
      expect(r8d0754Level(bad)).toBe(0)
      expect(isR8D0754(bad)).toBe(false)
    }
  })

  it('r8d0754Ids 与表键一致', () => {
    expect(r8d0754Ids()).toEqual(Object.keys(R8D0754))
  })

  it('r8d0754Level / isR8D0754 一致', () => {
    for (const key of Object.keys(R8D0754)) expect(r8d0754Level(key)).toBe(r8d0754Of(key)!.level)
    const hit = Object.keys(R8D0754).find((k) => r8d0754Level(k) >= 4)!
    expect(isR8D0754(hit)).toBe(true)
    expect(isR8D0754('nope')).toBe(false)
  })

  it('r8d0754Line 含文字', () => {
    const key = Object.keys(R8D0754)[0]
    expect(r8d0754Line(key)).toContain(r8d0754Of(key)!.text)
  })
})
