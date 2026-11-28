import { describe, it, expect } from 'vitest'
import { R8D0007, r8d0007Of, r8d0007Line, r8d0007Level, isR8D0007, r8d0007Ids } from '../shared/social/npcR8d0007'

describe('NPC 坚毅度', () => {
  it('每人都有坚毅度记录', () => {
    for (const key of Object.keys(R8D0007)) {
      const v = r8d0007Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0007Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0007)[0]
    const v = r8d0007Of(key)!
    v.text = '污染'
    expect(r8d0007Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0007Of(bad)).toBeNull()
      expect(r8d0007Line(bad)).toBe('')
      expect(r8d0007Level(bad)).toBe(0)
      expect(isR8D0007(bad)).toBe(false)
    }
  })

  it('r8d0007Ids 与表键一致', () => {
    expect(r8d0007Ids()).toEqual(Object.keys(R8D0007))
  })

  it('r8d0007Level / isR8D0007 一致', () => {
    for (const key of Object.keys(R8D0007)) expect(r8d0007Level(key)).toBe(r8d0007Of(key)!.level)
    const hit = Object.keys(R8D0007).find((k) => r8d0007Level(k) >= 2)!
    expect(isR8D0007(hit)).toBe(true)
    expect(isR8D0007('nope')).toBe(false)
  })

  it('r8d0007Line 含文字', () => {
    const key = Object.keys(R8D0007)[0]
    expect(r8d0007Line(key)).toContain(r8d0007Of(key)!.text)
  })
})
