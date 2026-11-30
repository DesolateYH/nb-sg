import { describe, it, expect } from 'vitest'
import { R8D2007, r8d2007Of, r8d2007Line, r8d2007Level, isR8D2007, r8d2007Ids } from '../shared/social/npcR8d2007'

describe('NPC 坚毅风', () => {
  it('每人都有坚毅风记录', () => {
    for (const key of Object.keys(R8D2007)) {
      const v = r8d2007Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2007Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2007)[0]
    const v = r8d2007Of(key)!
    v.text = '污染'
    expect(r8d2007Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2007Of(bad)).toBeNull()
      expect(r8d2007Line(bad)).toBe('')
      expect(r8d2007Level(bad)).toBe(0)
      expect(isR8D2007(bad)).toBe(false)
    }
  })

  it('r8d2007Ids 与表键一致', () => {
    expect(r8d2007Ids()).toEqual(Object.keys(R8D2007))
  })

  it('r8d2007Level / isR8D2007 一致', () => {
    for (const key of Object.keys(R8D2007)) expect(r8d2007Level(key)).toBe(r8d2007Of(key)!.level)
    const hit = Object.keys(R8D2007).find((k) => r8d2007Level(k) >= 2)!
    expect(isR8D2007(hit)).toBe(true)
    expect(isR8D2007('nope')).toBe(false)
  })

  it('r8d2007Line 含文字', () => {
    const key = Object.keys(R8D2007)[0]
    expect(r8d2007Line(key)).toContain(r8d2007Of(key)!.text)
  })
})
