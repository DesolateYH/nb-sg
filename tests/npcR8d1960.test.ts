import { describe, it, expect } from 'vitest'
import { R8D1960, r8d1960Of, r8d1960Line, r8d1960Level, isR8D1960, r8d1960Ids } from '../shared/social/npcR8d1960'

describe('NPC 朴实怀', () => {
  it('每人都有朴实怀记录', () => {
    for (const key of Object.keys(R8D1960)) {
      const v = r8d1960Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1960Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1960)[0]
    const v = r8d1960Of(key)!
    v.text = '污染'
    expect(r8d1960Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1960Of(bad)).toBeNull()
      expect(r8d1960Line(bad)).toBe('')
      expect(r8d1960Level(bad)).toBe(0)
      expect(isR8D1960(bad)).toBe(false)
    }
  })

  it('r8d1960Ids 与表键一致', () => {
    expect(r8d1960Ids()).toEqual(Object.keys(R8D1960))
  })

  it('r8d1960Level / isR8D1960 一致', () => {
    for (const key of Object.keys(R8D1960)) expect(r8d1960Level(key)).toBe(r8d1960Of(key)!.level)
    const hit = Object.keys(R8D1960).find((k) => r8d1960Level(k) >= 5)!
    expect(isR8D1960(hit)).toBe(true)
    expect(isR8D1960('nope')).toBe(false)
  })

  it('r8d1960Line 含文字', () => {
    const key = Object.keys(R8D1960)[0]
    expect(r8d1960Line(key)).toContain(r8d1960Of(key)!.text)
  })
})
