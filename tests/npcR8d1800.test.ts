import { describe, it, expect } from 'vitest'
import { R8D1800, r8d1800Of, r8d1800Line, r8d1800Level, isR8D1800, r8d1800Ids } from '../shared/social/npcR8d1800'

describe('NPC 灵巧品', () => {
  it('每人都有灵巧品记录', () => {
    for (const key of Object.keys(R8D1800)) {
      const v = r8d1800Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1800Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1800)[0]
    const v = r8d1800Of(key)!
    v.text = '污染'
    expect(r8d1800Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1800Of(bad)).toBeNull()
      expect(r8d1800Line(bad)).toBe('')
      expect(r8d1800Level(bad)).toBe(0)
      expect(isR8D1800(bad)).toBe(false)
    }
  })

  it('r8d1800Ids 与表键一致', () => {
    expect(r8d1800Ids()).toEqual(Object.keys(R8D1800))
  })

  it('r8d1800Level / isR8D1800 一致', () => {
    for (const key of Object.keys(R8D1800)) expect(r8d1800Level(key)).toBe(r8d1800Of(key)!.level)
    const hit = Object.keys(R8D1800).find((k) => r8d1800Level(k) >= 5)!
    expect(isR8D1800(hit)).toBe(true)
    expect(isR8D1800('nope')).toBe(false)
  })

  it('r8d1800Line 含文字', () => {
    const key = Object.keys(R8D1800)[0]
    expect(r8d1800Line(key)).toContain(r8d1800Of(key)!.text)
  })
})
