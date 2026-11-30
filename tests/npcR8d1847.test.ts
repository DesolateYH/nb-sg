import { describe, it, expect } from 'vitest'
import { R8D1847, r8d1847Of, r8d1847Line, r8d1847Level, isR8D1847, r8d1847Ids } from '../shared/social/npcR8d1847'

describe('NPC 精明格', () => {
  it('每人都有精明格记录', () => {
    for (const key of Object.keys(R8D1847)) {
      const v = r8d1847Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1847Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1847)[0]
    const v = r8d1847Of(key)!
    v.text = '污染'
    expect(r8d1847Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1847Of(bad)).toBeNull()
      expect(r8d1847Line(bad)).toBe('')
      expect(r8d1847Level(bad)).toBe(0)
      expect(isR8D1847(bad)).toBe(false)
    }
  })

  it('r8d1847Ids 与表键一致', () => {
    expect(r8d1847Ids()).toEqual(Object.keys(R8D1847))
  })

  it('r8d1847Level / isR8D1847 一致', () => {
    for (const key of Object.keys(R8D1847)) expect(r8d1847Level(key)).toBe(r8d1847Of(key)!.level)
    const hit = Object.keys(R8D1847).find((k) => r8d1847Level(k) >= 2)!
    expect(isR8D1847(hit)).toBe(true)
    expect(isR8D1847('nope')).toBe(false)
  })

  it('r8d1847Line 含文字', () => {
    const key = Object.keys(R8D1847)[0]
    expect(r8d1847Line(key)).toContain(r8d1847Of(key)!.text)
  })
})
