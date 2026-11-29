import { describe, it, expect } from 'vitest'
import { R8D1000, r8d1000Of, r8d1000Line, r8d1000Level, isR8D1000, r8d1000Ids } from '../shared/social/npcR8d1000'

describe('NPC 灵巧锋', () => {
  it('每人都有灵巧锋记录', () => {
    for (const key of Object.keys(R8D1000)) {
      const v = r8d1000Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1000Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1000)[0]
    const v = r8d1000Of(key)!
    v.text = '污染'
    expect(r8d1000Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1000Of(bad)).toBeNull()
      expect(r8d1000Line(bad)).toBe('')
      expect(r8d1000Level(bad)).toBe(0)
      expect(isR8D1000(bad)).toBe(false)
    }
  })

  it('r8d1000Ids 与表键一致', () => {
    expect(r8d1000Ids()).toEqual(Object.keys(R8D1000))
  })

  it('r8d1000Level / isR8D1000 一致', () => {
    for (const key of Object.keys(R8D1000)) expect(r8d1000Level(key)).toBe(r8d1000Of(key)!.level)
    const hit = Object.keys(R8D1000).find((k) => r8d1000Level(k) >= 5)!
    expect(isR8D1000(hit)).toBe(true)
    expect(isR8D1000('nope')).toBe(false)
  })

  it('r8d1000Line 含文字', () => {
    const key = Object.keys(R8D1000)[0]
    expect(r8d1000Line(key)).toContain(r8d1000Of(key)!.text)
  })
})
