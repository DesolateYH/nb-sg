import { describe, it, expect } from 'vitest'
import { R8D1563, r8d1563Of, r8d1563Line, r8d1563Level, isR8D1563, r8d1563Ids } from '../shared/social/npcR8d1563'

describe('NPC 风趣见', () => {
  it('每人都有风趣见记录', () => {
    for (const key of Object.keys(R8D1563)) {
      const v = r8d1563Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1563Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1563)[0]
    const v = r8d1563Of(key)!
    v.text = '污染'
    expect(r8d1563Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1563Of(bad)).toBeNull()
      expect(r8d1563Line(bad)).toBe('')
      expect(r8d1563Level(bad)).toBe(0)
      expect(isR8D1563(bad)).toBe(false)
    }
  })

  it('r8d1563Ids 与表键一致', () => {
    expect(r8d1563Ids()).toEqual(Object.keys(R8D1563))
  })

  it('r8d1563Level / isR8D1563 一致', () => {
    for (const key of Object.keys(R8D1563)) expect(r8d1563Level(key)).toBe(r8d1563Of(key)!.level)
    const hit = Object.keys(R8D1563).find((k) => r8d1563Level(k) >= 3)!
    expect(isR8D1563(hit)).toBe(true)
    expect(isR8D1563('nope')).toBe(false)
  })

  it('r8d1563Line 含文字', () => {
    const key = Object.keys(R8D1563)[0]
    expect(r8d1563Line(key)).toContain(r8d1563Of(key)!.text)
  })
})
