import { describe, it, expect } from 'vitest'
import { R8D1934, r8d1934Of, r8d1934Line, r8d1934Level, isR8D1934, r8d1934Ids } from '../shared/social/npcR8d1934'

describe('NPC 乐观怀', () => {
  it('每人都有乐观怀记录', () => {
    for (const key of Object.keys(R8D1934)) {
      const v = r8d1934Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1934Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1934)[0]
    const v = r8d1934Of(key)!
    v.text = '污染'
    expect(r8d1934Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1934Of(bad)).toBeNull()
      expect(r8d1934Line(bad)).toBe('')
      expect(r8d1934Level(bad)).toBe(0)
      expect(isR8D1934(bad)).toBe(false)
    }
  })

  it('r8d1934Ids 与表键一致', () => {
    expect(r8d1934Ids()).toEqual(Object.keys(R8D1934))
  })

  it('r8d1934Level / isR8D1934 一致', () => {
    for (const key of Object.keys(R8D1934)) expect(r8d1934Level(key)).toBe(r8d1934Of(key)!.level)
    const hit = Object.keys(R8D1934).find((k) => r8d1934Level(k) >= 4)!
    expect(isR8D1934(hit)).toBe(true)
    expect(isR8D1934('nope')).toBe(false)
  })

  it('r8d1934Line 含文字', () => {
    const key = Object.keys(R8D1934)[0]
    expect(r8d1934Line(key)).toContain(r8d1934Of(key)!.text)
  })
})
