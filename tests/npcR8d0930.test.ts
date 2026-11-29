import { describe, it, expect } from 'vitest'
import { R8D0930, r8d0930Of, r8d0930Line, r8d0930Level, isR8D0930, r8d0930Ids } from '../shared/social/npcR8d0930'

describe('NPC 诚恳锋', () => {
  it('每人都有诚恳锋记录', () => {
    for (const key of Object.keys(R8D0930)) {
      const v = r8d0930Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0930Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0930)[0]
    const v = r8d0930Of(key)!
    v.text = '污染'
    expect(r8d0930Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0930Of(bad)).toBeNull()
      expect(r8d0930Line(bad)).toBe('')
      expect(r8d0930Level(bad)).toBe(0)
      expect(isR8D0930(bad)).toBe(false)
    }
  })

  it('r8d0930Ids 与表键一致', () => {
    expect(r8d0930Ids()).toEqual(Object.keys(R8D0930))
  })

  it('r8d0930Level / isR8D0930 一致', () => {
    for (const key of Object.keys(R8D0930)) expect(r8d0930Level(key)).toBe(r8d0930Of(key)!.level)
    const hit = Object.keys(R8D0930).find((k) => r8d0930Level(k) >= 5)!
    expect(isR8D0930(hit)).toBe(true)
    expect(isR8D0930('nope')).toBe(false)
  })

  it('r8d0930Line 含文字', () => {
    const key = Object.keys(R8D0930)[0]
    expect(r8d0930Line(key)).toContain(r8d0930Of(key)!.text)
  })
})
