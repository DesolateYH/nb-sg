import { describe, it, expect } from 'vitest'
import { R8D0095, r8d0095Of, r8d0095Line, r8d0095Level, isR8D0095, r8d0095Ids } from '../shared/social/npcR8d0095'

describe('NPC 大方度', () => {
  it('每人都有大方度记录', () => {
    for (const key of Object.keys(R8D0095)) {
      const v = r8d0095Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0095Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0095)[0]
    const v = r8d0095Of(key)!
    v.text = '污染'
    expect(r8d0095Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0095Of(bad)).toBeNull()
      expect(r8d0095Line(bad)).toBe('')
      expect(r8d0095Level(bad)).toBe(0)
      expect(isR8D0095(bad)).toBe(false)
    }
  })

  it('r8d0095Ids 与表键一致', () => {
    expect(r8d0095Ids()).toEqual(Object.keys(R8D0095))
  })

  it('r8d0095Level / isR8D0095 一致', () => {
    for (const key of Object.keys(R8D0095)) expect(r8d0095Level(key)).toBe(r8d0095Of(key)!.level)
    const hit = Object.keys(R8D0095).find((k) => r8d0095Level(k) >= 5)!
    expect(isR8D0095(hit)).toBe(true)
    expect(isR8D0095('nope')).toBe(false)
  })

  it('r8d0095Line 含文字', () => {
    const key = Object.keys(R8D0095)[0]
    expect(r8d0095Line(key)).toContain(r8d0095Of(key)!.text)
  })
})
