import { describe, it, expect } from 'vitest'
import { R8D2754, r8d2754Of, r8d2754Line, r8d2754Level, isR8D2754, r8d2754Ids } from '../shared/social/npcR8d2754'

describe('NPC 仗义朗', () => {
  it('每人都有仗义朗记录', () => {
    for (const key of Object.keys(R8D2754)) {
      const v = r8d2754Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2754Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2754)[0]
    const v = r8d2754Of(key)!
    v.text = '污染'
    expect(r8d2754Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2754Of(bad)).toBeNull()
      expect(r8d2754Line(bad)).toBe('')
      expect(r8d2754Level(bad)).toBe(0)
      expect(isR8D2754(bad)).toBe(false)
    }
  })

  it('r8d2754Ids 与表键一致', () => {
    expect(r8d2754Ids()).toEqual(Object.keys(R8D2754))
  })

  it('r8d2754Level / isR8D2754 一致', () => {
    for (const key of Object.keys(R8D2754)) expect(r8d2754Level(key)).toBe(r8d2754Of(key)!.level)
    const hit = Object.keys(R8D2754).find((k) => r8d2754Level(k) >= 4)!
    expect(isR8D2754(hit)).toBe(true)
    expect(isR8D2754('nope')).toBe(false)
  })

  it('r8d2754Line 含文字', () => {
    const key = Object.keys(R8D2754)[0]
    expect(r8d2754Line(key)).toContain(r8d2754Of(key)!.text)
  })
})
