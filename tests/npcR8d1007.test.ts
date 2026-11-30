import { describe, it, expect } from 'vitest'
import { R8D1007, r8d1007Of, r8d1007Line, r8d1007Level, isR8D1007, r8d1007Ids } from '../shared/social/npcR8d1007'

describe('NPC 坚毅志', () => {
  it('每人都有坚毅志记录', () => {
    for (const key of Object.keys(R8D1007)) {
      const v = r8d1007Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1007Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1007)[0]
    const v = r8d1007Of(key)!
    v.text = '污染'
    expect(r8d1007Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1007Of(bad)).toBeNull()
      expect(r8d1007Line(bad)).toBe('')
      expect(r8d1007Level(bad)).toBe(0)
      expect(isR8D1007(bad)).toBe(false)
    }
  })

  it('r8d1007Ids 与表键一致', () => {
    expect(r8d1007Ids()).toEqual(Object.keys(R8D1007))
  })

  it('r8d1007Level / isR8D1007 一致', () => {
    for (const key of Object.keys(R8D1007)) expect(r8d1007Level(key)).toBe(r8d1007Of(key)!.level)
    const hit = Object.keys(R8D1007).find((k) => r8d1007Level(k) >= 2)!
    expect(isR8D1007(hit)).toBe(true)
    expect(isR8D1007('nope')).toBe(false)
  })

  it('r8d1007Line 含文字', () => {
    const key = Object.keys(R8D1007)[0]
    expect(r8d1007Line(key)).toContain(r8d1007Of(key)!.text)
  })
})
