import { describe, it, expect } from 'vitest'
import { R8D2814, r8d2814Of, r8d2814Line, r8d2814Level, isR8D2814, r8d2814Ids } from '../shared/social/npcR8d2814'

describe('NPC 决绝肃', () => {
  it('每人都有决绝肃记录', () => {
    for (const key of Object.keys(R8D2814)) {
      const v = r8d2814Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2814Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2814)[0]
    const v = r8d2814Of(key)!
    v.text = '污染'
    expect(r8d2814Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2814Of(bad)).toBeNull()
      expect(r8d2814Line(bad)).toBe('')
      expect(r8d2814Level(bad)).toBe(0)
      expect(isR8D2814(bad)).toBe(false)
    }
  })

  it('r8d2814Ids 与表键一致', () => {
    expect(r8d2814Ids()).toEqual(Object.keys(R8D2814))
  })

  it('r8d2814Level / isR8D2814 一致', () => {
    for (const key of Object.keys(R8D2814)) expect(r8d2814Level(key)).toBe(r8d2814Of(key)!.level)
    const hit = Object.keys(R8D2814).find((k) => r8d2814Level(k) >= 4)!
    expect(isR8D2814(hit)).toBe(true)
    expect(isR8D2814('nope')).toBe(false)
  })

  it('r8d2814Line 含文字', () => {
    const key = Object.keys(R8D2814)[0]
    expect(r8d2814Line(key)).toContain(r8d2814Of(key)!.text)
  })
})
