import { describe, it, expect } from 'vitest'
import { R8D1095, r8d1095Of, r8d1095Line, r8d1095Level, isR8D1095, r8d1095Ids } from '../shared/social/npcR8d1095'

describe('NPC 大方志', () => {
  it('每人都有大方志记录', () => {
    for (const key of Object.keys(R8D1095)) {
      const v = r8d1095Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1095Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1095)[0]
    const v = r8d1095Of(key)!
    v.text = '污染'
    expect(r8d1095Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1095Of(bad)).toBeNull()
      expect(r8d1095Line(bad)).toBe('')
      expect(r8d1095Level(bad)).toBe(0)
      expect(isR8D1095(bad)).toBe(false)
    }
  })

  it('r8d1095Ids 与表键一致', () => {
    expect(r8d1095Ids()).toEqual(Object.keys(R8D1095))
  })

  it('r8d1095Level / isR8D1095 一致', () => {
    for (const key of Object.keys(R8D1095)) expect(r8d1095Level(key)).toBe(r8d1095Of(key)!.level)
    const hit = Object.keys(R8D1095).find((k) => r8d1095Level(k) >= 5)!
    expect(isR8D1095(hit)).toBe(true)
    expect(isR8D1095('nope')).toBe(false)
  })

  it('r8d1095Line 含文字', () => {
    const key = Object.keys(R8D1095)[0]
    expect(r8d1095Line(key)).toContain(r8d1095Of(key)!.text)
  })
})
