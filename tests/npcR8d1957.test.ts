import { describe, it, expect } from 'vitest'
import { R8D1957, r8d1957Of, r8d1957Line, r8d1957Level, isR8D1957, r8d1957Ids } from '../shared/social/npcR8d1957'

describe('NPC 慈悲怀', () => {
  it('每人都有慈悲怀记录', () => {
    for (const key of Object.keys(R8D1957)) {
      const v = r8d1957Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1957Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1957)[0]
    const v = r8d1957Of(key)!
    v.text = '污染'
    expect(r8d1957Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1957Of(bad)).toBeNull()
      expect(r8d1957Line(bad)).toBe('')
      expect(r8d1957Level(bad)).toBe(0)
      expect(isR8D1957(bad)).toBe(false)
    }
  })

  it('r8d1957Ids 与表键一致', () => {
    expect(r8d1957Ids()).toEqual(Object.keys(R8D1957))
  })

  it('r8d1957Level / isR8D1957 一致', () => {
    for (const key of Object.keys(R8D1957)) expect(r8d1957Level(key)).toBe(r8d1957Of(key)!.level)
    const hit = Object.keys(R8D1957).find((k) => r8d1957Level(k) >= 2)!
    expect(isR8D1957(hit)).toBe(true)
    expect(isR8D1957('nope')).toBe(false)
  })

  it('r8d1957Line 含文字', () => {
    const key = Object.keys(R8D1957)[0]
    expect(r8d1957Line(key)).toContain(r8d1957Of(key)!.text)
  })
})
