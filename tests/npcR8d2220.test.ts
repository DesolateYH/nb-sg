import { describe, it, expect } from 'vitest'
import { R8D2220, r8d2220Of, r8d2220Line, r8d2220Level, isR8D2220, r8d2220Ids } from '../shared/social/npcR8d2220'

describe('NPC 刻苦态', () => {
  it('每人都有刻苦态记录', () => {
    for (const key of Object.keys(R8D2220)) {
      const v = r8d2220Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2220Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2220)[0]
    const v = r8d2220Of(key)!
    v.text = '污染'
    expect(r8d2220Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2220Of(bad)).toBeNull()
      expect(r8d2220Line(bad)).toBe('')
      expect(r8d2220Level(bad)).toBe(0)
      expect(isR8D2220(bad)).toBe(false)
    }
  })

  it('r8d2220Ids 与表键一致', () => {
    expect(r8d2220Ids()).toEqual(Object.keys(R8D2220))
  })

  it('r8d2220Level / isR8D2220 一致', () => {
    for (const key of Object.keys(R8D2220)) expect(r8d2220Level(key)).toBe(r8d2220Of(key)!.level)
    const hit = Object.keys(R8D2220).find((k) => r8d2220Level(k) >= 5)!
    expect(isR8D2220(hit)).toBe(true)
    expect(isR8D2220('nope')).toBe(false)
  })

  it('r8d2220Line 含文字', () => {
    const key = Object.keys(R8D2220)[0]
    expect(r8d2220Line(key)).toContain(r8d2220Of(key)!.text)
  })
})
