import { describe, it, expect } from 'vitest'
import { R8D1936, r8d1936Of, r8d1936Line, r8d1936Level, isR8D1936, r8d1936Ids } from '../shared/social/npcR8d1936'

describe('NPC 大度怀', () => {
  it('每人都有大度怀记录', () => {
    for (const key of Object.keys(R8D1936)) {
      const v = r8d1936Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1936Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1936)[0]
    const v = r8d1936Of(key)!
    v.text = '污染'
    expect(r8d1936Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1936Of(bad)).toBeNull()
      expect(r8d1936Line(bad)).toBe('')
      expect(r8d1936Level(bad)).toBe(0)
      expect(isR8D1936(bad)).toBe(false)
    }
  })

  it('r8d1936Ids 与表键一致', () => {
    expect(r8d1936Ids()).toEqual(Object.keys(R8D1936))
  })

  it('r8d1936Level / isR8D1936 一致', () => {
    for (const key of Object.keys(R8D1936)) expect(r8d1936Level(key)).toBe(r8d1936Of(key)!.level)
    const hit = Object.keys(R8D1936).find((k) => r8d1936Level(k) >= 1)!
    expect(isR8D1936(hit)).toBe(true)
    expect(isR8D1936('nope')).toBe(false)
  })

  it('r8d1936Line 含文字', () => {
    const key = Object.keys(R8D1936)[0]
    expect(r8d1936Line(key)).toContain(r8d1936Of(key)!.text)
  })
})
