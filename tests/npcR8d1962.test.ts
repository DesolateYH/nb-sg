import { describe, it, expect } from 'vitest'
import { R8D1962, r8d1962Of, r8d1962Line, r8d1962Level, isR8D1962, r8d1962Ids } from '../shared/social/npcR8d1962'

describe('NPC 诙谐怀', () => {
  it('每人都有诙谐怀记录', () => {
    for (const key of Object.keys(R8D1962)) {
      const v = r8d1962Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1962Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1962)[0]
    const v = r8d1962Of(key)!
    v.text = '污染'
    expect(r8d1962Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1962Of(bad)).toBeNull()
      expect(r8d1962Line(bad)).toBe('')
      expect(r8d1962Level(bad)).toBe(0)
      expect(isR8D1962(bad)).toBe(false)
    }
  })

  it('r8d1962Ids 与表键一致', () => {
    expect(r8d1962Ids()).toEqual(Object.keys(R8D1962))
  })

  it('r8d1962Level / isR8D1962 一致', () => {
    for (const key of Object.keys(R8D1962)) expect(r8d1962Level(key)).toBe(r8d1962Of(key)!.level)
    const hit = Object.keys(R8D1962).find((k) => r8d1962Level(k) >= 2)!
    expect(isR8D1962(hit)).toBe(true)
    expect(isR8D1962('nope')).toBe(false)
  })

  it('r8d1962Line 含文字', () => {
    const key = Object.keys(R8D1962)[0]
    expect(r8d1962Line(key)).toContain(r8d1962Of(key)!.text)
  })
})
