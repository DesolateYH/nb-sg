import { describe, it, expect } from 'vitest'
import { R8D2677, r8d2677Of, r8d2677Line, r8d2677Level, isR8D2677, r8d2677Ids } from '../shared/social/npcR8d2677'

describe('NPC 坦率韧', () => {
  it('每人都有坦率韧记录', () => {
    for (const key of Object.keys(R8D2677)) {
      const v = r8d2677Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2677Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2677)[0]
    const v = r8d2677Of(key)!
    v.text = '污染'
    expect(r8d2677Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2677Of(bad)).toBeNull()
      expect(r8d2677Line(bad)).toBe('')
      expect(r8d2677Level(bad)).toBe(0)
      expect(isR8D2677(bad)).toBe(false)
    }
  })

  it('r8d2677Ids 与表键一致', () => {
    expect(r8d2677Ids()).toEqual(Object.keys(R8D2677))
  })

  it('r8d2677Level / isR8D2677 一致', () => {
    for (const key of Object.keys(R8D2677)) expect(r8d2677Level(key)).toBe(r8d2677Of(key)!.level)
    const hit = Object.keys(R8D2677).find((k) => r8d2677Level(k) >= 2)!
    expect(isR8D2677(hit)).toBe(true)
    expect(isR8D2677('nope')).toBe(false)
  })

  it('r8d2677Line 含文字', () => {
    const key = Object.keys(R8D2677)[0]
    expect(r8d2677Line(key)).toContain(r8d2677Of(key)!.text)
  })
})
