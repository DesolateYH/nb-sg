import { describe, it, expect } from 'vitest'
import { R8D1677, r8d1677Of, r8d1677Line, r8d1677Level, isR8D1677, r8d1677Ids } from '../shared/social/npcR8d1677'

describe('NPC 坦率识', () => {
  it('每人都有坦率识记录', () => {
    for (const key of Object.keys(R8D1677)) {
      const v = r8d1677Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1677Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1677)[0]
    const v = r8d1677Of(key)!
    v.text = '污染'
    expect(r8d1677Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1677Of(bad)).toBeNull()
      expect(r8d1677Line(bad)).toBe('')
      expect(r8d1677Level(bad)).toBe(0)
      expect(isR8D1677(bad)).toBe(false)
    }
  })

  it('r8d1677Ids 与表键一致', () => {
    expect(r8d1677Ids()).toEqual(Object.keys(R8D1677))
  })

  it('r8d1677Level / isR8D1677 一致', () => {
    for (const key of Object.keys(R8D1677)) expect(r8d1677Level(key)).toBe(r8d1677Of(key)!.level)
    const hit = Object.keys(R8D1677).find((k) => r8d1677Level(k) >= 2)!
    expect(isR8D1677(hit)).toBe(true)
    expect(isR8D1677('nope')).toBe(false)
  })

  it('r8d1677Line 含文字', () => {
    const key = Object.keys(R8D1677)[0]
    expect(r8d1677Line(key)).toContain(r8d1677Of(key)!.text)
  })
})
