import { describe, it, expect } from 'vitest'
import { R8D0936, r8d0936Of, r8d0936Line, r8d0936Level, isR8D0936, r8d0936Ids } from '../shared/social/npcR8d0936'

describe('NPC 大度锋', () => {
  it('每人都有大度锋记录', () => {
    for (const key of Object.keys(R8D0936)) {
      const v = r8d0936Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0936Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0936)[0]
    const v = r8d0936Of(key)!
    v.text = '污染'
    expect(r8d0936Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0936Of(bad)).toBeNull()
      expect(r8d0936Line(bad)).toBe('')
      expect(r8d0936Level(bad)).toBe(0)
      expect(isR8D0936(bad)).toBe(false)
    }
  })

  it('r8d0936Ids 与表键一致', () => {
    expect(r8d0936Ids()).toEqual(Object.keys(R8D0936))
  })

  it('r8d0936Level / isR8D0936 一致', () => {
    for (const key of Object.keys(R8D0936)) expect(r8d0936Level(key)).toBe(r8d0936Of(key)!.level)
    const hit = Object.keys(R8D0936).find((k) => r8d0936Level(k) >= 1)!
    expect(isR8D0936(hit)).toBe(true)
    expect(isR8D0936('nope')).toBe(false)
  })

  it('r8d0936Line 含文字', () => {
    const key = Object.keys(R8D0936)[0]
    expect(r8d0936Line(key)).toContain(r8d0936Of(key)!.text)
  })
})
