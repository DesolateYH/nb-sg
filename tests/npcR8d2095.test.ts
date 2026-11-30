import { describe, it, expect } from 'vitest'
import { R8D2095, r8d2095Of, r8d2095Line, r8d2095Level, isR8D2095, r8d2095Ids } from '../shared/social/npcR8d2095'

describe('NPC 大方风', () => {
  it('每人都有大方风记录', () => {
    for (const key of Object.keys(R8D2095)) {
      const v = r8d2095Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2095Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2095)[0]
    const v = r8d2095Of(key)!
    v.text = '污染'
    expect(r8d2095Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2095Of(bad)).toBeNull()
      expect(r8d2095Line(bad)).toBe('')
      expect(r8d2095Level(bad)).toBe(0)
      expect(isR8D2095(bad)).toBe(false)
    }
  })

  it('r8d2095Ids 与表键一致', () => {
    expect(r8d2095Ids()).toEqual(Object.keys(R8D2095))
  })

  it('r8d2095Level / isR8D2095 一致', () => {
    for (const key of Object.keys(R8D2095)) expect(r8d2095Level(key)).toBe(r8d2095Of(key)!.level)
    const hit = Object.keys(R8D2095).find((k) => r8d2095Level(k) >= 5)!
    expect(isR8D2095(hit)).toBe(true)
    expect(isR8D2095('nope')).toBe(false)
  })

  it('r8d2095Line 含文字', () => {
    const key = Object.keys(R8D2095)[0]
    expect(r8d2095Line(key)).toContain(r8d2095Of(key)!.text)
  })
})
