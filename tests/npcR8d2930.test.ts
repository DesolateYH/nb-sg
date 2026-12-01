import { describe, it, expect } from 'vitest'
import { R8D2930, r8d2930Of, r8d2930Line, r8d2930Level, isR8D2930, r8d2930Ids } from '../shared/social/npcR8d2930'

describe('NPC 诚恳穆', () => {
  it('每人都有诚恳穆记录', () => {
    for (const key of Object.keys(R8D2930)) {
      const v = r8d2930Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2930Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2930)[0]
    const v = r8d2930Of(key)!
    v.text = '污染'
    expect(r8d2930Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2930Of(bad)).toBeNull()
      expect(r8d2930Line(bad)).toBe('')
      expect(r8d2930Level(bad)).toBe(0)
      expect(isR8D2930(bad)).toBe(false)
    }
  })

  it('r8d2930Ids 与表键一致', () => {
    expect(r8d2930Ids()).toEqual(Object.keys(R8D2930))
  })

  it('r8d2930Level / isR8D2930 一致', () => {
    for (const key of Object.keys(R8D2930)) expect(r8d2930Level(key)).toBe(r8d2930Of(key)!.level)
    const hit = Object.keys(R8D2930).find((k) => r8d2930Level(k) >= 5)!
    expect(isR8D2930(hit)).toBe(true)
    expect(isR8D2930('nope')).toBe(false)
  })

  it('r8d2930Line 含文字', () => {
    const key = Object.keys(R8D2930)[0]
    expect(r8d2930Line(key)).toContain(r8d2930Of(key)!.text)
  })
})
