import { describe, it, expect } from 'vitest'
import { R8D1995, r8d1995Of, r8d1995Line, r8d1995Level, isR8D1995, r8d1995Ids } from '../shared/social/npcR8d1995'

describe('NPC 大方怀', () => {
  it('每人都有大方怀记录', () => {
    for (const key of Object.keys(R8D1995)) {
      const v = r8d1995Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1995Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1995)[0]
    const v = r8d1995Of(key)!
    v.text = '污染'
    expect(r8d1995Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1995Of(bad)).toBeNull()
      expect(r8d1995Line(bad)).toBe('')
      expect(r8d1995Level(bad)).toBe(0)
      expect(isR8D1995(bad)).toBe(false)
    }
  })

  it('r8d1995Ids 与表键一致', () => {
    expect(r8d1995Ids()).toEqual(Object.keys(R8D1995))
  })

  it('r8d1995Level / isR8D1995 一致', () => {
    for (const key of Object.keys(R8D1995)) expect(r8d1995Level(key)).toBe(r8d1995Of(key)!.level)
    const hit = Object.keys(R8D1995).find((k) => r8d1995Level(k) >= 5)!
    expect(isR8D1995(hit)).toBe(true)
    expect(isR8D1995('nope')).toBe(false)
  })

  it('r8d1995Line 含文字', () => {
    const key = Object.keys(R8D1995)[0]
    expect(r8d1995Line(key)).toContain(r8d1995Of(key)!.text)
  })
})
