import { describe, it, expect } from 'vitest'
import { R8D2837, r8d2837Of, r8d2837Line, r8d2837Level, isR8D2837, r8d2837Ids } from '../shared/social/npcR8d2837'

describe('NPC 宽容肃', () => {
  it('每人都有宽容肃记录', () => {
    for (const key of Object.keys(R8D2837)) {
      const v = r8d2837Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2837Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2837)[0]
    const v = r8d2837Of(key)!
    v.text = '污染'
    expect(r8d2837Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2837Of(bad)).toBeNull()
      expect(r8d2837Line(bad)).toBe('')
      expect(r8d2837Level(bad)).toBe(0)
      expect(isR8D2837(bad)).toBe(false)
    }
  })

  it('r8d2837Ids 与表键一致', () => {
    expect(r8d2837Ids()).toEqual(Object.keys(R8D2837))
  })

  it('r8d2837Level / isR8D2837 一致', () => {
    for (const key of Object.keys(R8D2837)) expect(r8d2837Level(key)).toBe(r8d2837Of(key)!.level)
    const hit = Object.keys(R8D2837).find((k) => r8d2837Level(k) >= 2)!
    expect(isR8D2837(hit)).toBe(true)
    expect(isR8D2837('nope')).toBe(false)
  })

  it('r8d2837Line 含文字', () => {
    const key = Object.keys(R8D2837)[0]
    expect(r8d2837Line(key)).toContain(r8d2837Of(key)!.text)
  })
})
