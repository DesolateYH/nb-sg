import { describe, it, expect } from 'vitest'
import { R8D2780, r8d2780Of, r8d2780Line, r8d2780Level, isR8D2780, r8d2780Ids } from '../shared/social/npcR8d2780'

describe('NPC 温柔朗', () => {
  it('每人都有温柔朗记录', () => {
    for (const key of Object.keys(R8D2780)) {
      const v = r8d2780Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2780Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2780)[0]
    const v = r8d2780Of(key)!
    v.text = '污染'
    expect(r8d2780Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2780Of(bad)).toBeNull()
      expect(r8d2780Line(bad)).toBe('')
      expect(r8d2780Level(bad)).toBe(0)
      expect(isR8D2780(bad)).toBe(false)
    }
  })

  it('r8d2780Ids 与表键一致', () => {
    expect(r8d2780Ids()).toEqual(Object.keys(R8D2780))
  })

  it('r8d2780Level / isR8D2780 一致', () => {
    for (const key of Object.keys(R8D2780)) expect(r8d2780Level(key)).toBe(r8d2780Of(key)!.level)
    const hit = Object.keys(R8D2780).find((k) => r8d2780Level(k) >= 5)!
    expect(isR8D2780(hit)).toBe(true)
    expect(isR8D2780('nope')).toBe(false)
  })

  it('r8d2780Line 含文字', () => {
    const key = Object.keys(R8D2780)[0]
    expect(r8d2780Line(key)).toContain(r8d2780Of(key)!.text)
  })
})
