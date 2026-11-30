import { describe, it, expect } from 'vitest'
import { R8D1147, r8d1147Of, r8d1147Line, r8d1147Level, isR8D1147, r8d1147Ids } from '../shared/social/npcR8d1147'

describe('NPC 精明情', () => {
  it('每人都有精明情记录', () => {
    for (const key of Object.keys(R8D1147)) {
      const v = r8d1147Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1147Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1147)[0]
    const v = r8d1147Of(key)!
    v.text = '污染'
    expect(r8d1147Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1147Of(bad)).toBeNull()
      expect(r8d1147Line(bad)).toBe('')
      expect(r8d1147Level(bad)).toBe(0)
      expect(isR8D1147(bad)).toBe(false)
    }
  })

  it('r8d1147Ids 与表键一致', () => {
    expect(r8d1147Ids()).toEqual(Object.keys(R8D1147))
  })

  it('r8d1147Level / isR8D1147 一致', () => {
    for (const key of Object.keys(R8D1147)) expect(r8d1147Level(key)).toBe(r8d1147Of(key)!.level)
    const hit = Object.keys(R8D1147).find((k) => r8d1147Level(k) >= 2)!
    expect(isR8D1147(hit)).toBe(true)
    expect(isR8D1147('nope')).toBe(false)
  })

  it('r8d1147Line 含文字', () => {
    const key = Object.keys(R8D1147)[0]
    expect(r8d1147Line(key)).toContain(r8d1147Of(key)!.text)
  })
})
