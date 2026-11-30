import { describe, it, expect } from 'vitest'
import { R8D1777, r8d1777Of, r8d1777Line, r8d1777Level, isR8D1777, r8d1777Ids } from '../shared/social/npcR8d1777'

describe('NPC 坦率品', () => {
  it('每人都有坦率品记录', () => {
    for (const key of Object.keys(R8D1777)) {
      const v = r8d1777Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1777Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1777)[0]
    const v = r8d1777Of(key)!
    v.text = '污染'
    expect(r8d1777Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1777Of(bad)).toBeNull()
      expect(r8d1777Line(bad)).toBe('')
      expect(r8d1777Level(bad)).toBe(0)
      expect(isR8D1777(bad)).toBe(false)
    }
  })

  it('r8d1777Ids 与表键一致', () => {
    expect(r8d1777Ids()).toEqual(Object.keys(R8D1777))
  })

  it('r8d1777Level / isR8D1777 一致', () => {
    for (const key of Object.keys(R8D1777)) expect(r8d1777Level(key)).toBe(r8d1777Of(key)!.level)
    const hit = Object.keys(R8D1777).find((k) => r8d1777Level(k) >= 2)!
    expect(isR8D1777(hit)).toBe(true)
    expect(isR8D1777('nope')).toBe(false)
  })

  it('r8d1777Line 含文字', () => {
    const key = Object.keys(R8D1777)[0]
    expect(r8d1777Line(key)).toContain(r8d1777Of(key)!.text)
  })
})
