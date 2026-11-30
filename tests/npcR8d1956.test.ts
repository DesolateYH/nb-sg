import { describe, it, expect } from 'vitest'
import { R8D1956, r8d1956Of, r8d1956Line, r8d1956Level, isR8D1956, r8d1956Ids } from '../shared/social/npcR8d1956'

describe('NPC 仁厚怀', () => {
  it('每人都有仁厚怀记录', () => {
    for (const key of Object.keys(R8D1956)) {
      const v = r8d1956Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1956Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1956)[0]
    const v = r8d1956Of(key)!
    v.text = '污染'
    expect(r8d1956Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1956Of(bad)).toBeNull()
      expect(r8d1956Line(bad)).toBe('')
      expect(r8d1956Level(bad)).toBe(0)
      expect(isR8D1956(bad)).toBe(false)
    }
  })

  it('r8d1956Ids 与表键一致', () => {
    expect(r8d1956Ids()).toEqual(Object.keys(R8D1956))
  })

  it('r8d1956Level / isR8D1956 一致', () => {
    for (const key of Object.keys(R8D1956)) expect(r8d1956Level(key)).toBe(r8d1956Of(key)!.level)
    const hit = Object.keys(R8D1956).find((k) => r8d1956Level(k) >= 1)!
    expect(isR8D1956(hit)).toBe(true)
    expect(isR8D1956('nope')).toBe(false)
  })

  it('r8d1956Line 含文字', () => {
    const key = Object.keys(R8D1956)[0]
    expect(r8d1956Line(key)).toContain(r8d1956Of(key)!.text)
  })
})
