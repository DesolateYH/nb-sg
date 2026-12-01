import { describe, it, expect } from 'vitest'
import { R8D2847, r8d2847Of, r8d2847Line, r8d2847Level, isR8D2847, r8d2847Ids } from '../shared/social/npcR8d2847'

describe('NPC 精明肃', () => {
  it('每人都有精明肃记录', () => {
    for (const key of Object.keys(R8D2847)) {
      const v = r8d2847Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2847Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2847)[0]
    const v = r8d2847Of(key)!
    v.text = '污染'
    expect(r8d2847Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2847Of(bad)).toBeNull()
      expect(r8d2847Line(bad)).toBe('')
      expect(r8d2847Level(bad)).toBe(0)
      expect(isR8D2847(bad)).toBe(false)
    }
  })

  it('r8d2847Ids 与表键一致', () => {
    expect(r8d2847Ids()).toEqual(Object.keys(R8D2847))
  })

  it('r8d2847Level / isR8D2847 一致', () => {
    for (const key of Object.keys(R8D2847)) expect(r8d2847Level(key)).toBe(r8d2847Of(key)!.level)
    const hit = Object.keys(R8D2847).find((k) => r8d2847Level(k) >= 2)!
    expect(isR8D2847(hit)).toBe(true)
    expect(isR8D2847('nope')).toBe(false)
  })

  it('r8d2847Line 含文字', () => {
    const key = Object.keys(R8D2847)[0]
    expect(r8d2847Line(key)).toContain(r8d2847Of(key)!.text)
  })
})
