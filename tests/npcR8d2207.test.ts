import { describe, it, expect } from 'vitest'
import { R8D2207, r8d2207Of, r8d2207Line, r8d2207Level, isR8D2207, r8d2207Ids } from '../shared/social/npcR8d2207'

describe('NPC 坚毅态', () => {
  it('每人都有坚毅态记录', () => {
    for (const key of Object.keys(R8D2207)) {
      const v = r8d2207Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2207Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2207)[0]
    const v = r8d2207Of(key)!
    v.text = '污染'
    expect(r8d2207Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2207Of(bad)).toBeNull()
      expect(r8d2207Line(bad)).toBe('')
      expect(r8d2207Level(bad)).toBe(0)
      expect(isR8D2207(bad)).toBe(false)
    }
  })

  it('r8d2207Ids 与表键一致', () => {
    expect(r8d2207Ids()).toEqual(Object.keys(R8D2207))
  })

  it('r8d2207Level / isR8D2207 一致', () => {
    for (const key of Object.keys(R8D2207)) expect(r8d2207Level(key)).toBe(r8d2207Of(key)!.level)
    const hit = Object.keys(R8D2207).find((k) => r8d2207Level(k) >= 2)!
    expect(isR8D2207(hit)).toBe(true)
    expect(isR8D2207('nope')).toBe(false)
  })

  it('r8d2207Line 含文字', () => {
    const key = Object.keys(R8D2207)[0]
    expect(r8d2207Line(key)).toContain(r8d2207Of(key)!.text)
  })
})
