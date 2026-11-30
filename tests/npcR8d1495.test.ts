import { describe, it, expect } from 'vitest'
import { R8D1495, r8d1495Of, r8d1495Line, r8d1495Level, isR8D1495, r8d1495Ids } from '../shared/social/npcR8d1495'

describe('NPC 大方思', () => {
  it('每人都有大方思记录', () => {
    for (const key of Object.keys(R8D1495)) {
      const v = r8d1495Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1495Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1495)[0]
    const v = r8d1495Of(key)!
    v.text = '污染'
    expect(r8d1495Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1495Of(bad)).toBeNull()
      expect(r8d1495Line(bad)).toBe('')
      expect(r8d1495Level(bad)).toBe(0)
      expect(isR8D1495(bad)).toBe(false)
    }
  })

  it('r8d1495Ids 与表键一致', () => {
    expect(r8d1495Ids()).toEqual(Object.keys(R8D1495))
  })

  it('r8d1495Level / isR8D1495 一致', () => {
    for (const key of Object.keys(R8D1495)) expect(r8d1495Level(key)).toBe(r8d1495Of(key)!.level)
    const hit = Object.keys(R8D1495).find((k) => r8d1495Level(k) >= 5)!
    expect(isR8D1495(hit)).toBe(true)
    expect(isR8D1495('nope')).toBe(false)
  })

  it('r8d1495Line 含文字', () => {
    const key = Object.keys(R8D1495)[0]
    expect(r8d1495Line(key)).toContain(r8d1495Of(key)!.text)
  })
})
