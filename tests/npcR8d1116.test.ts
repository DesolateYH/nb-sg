import { describe, it, expect } from 'vitest'
import { R8D1116, r8d1116Of, r8d1116Line, r8d1116Level, isR8D1116, r8d1116Ids } from '../shared/social/npcR8d1116'

describe('NPC 倔强情', () => {
  it('每人都有倔强情记录', () => {
    for (const key of Object.keys(R8D1116)) {
      const v = r8d1116Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1116Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1116)[0]
    const v = r8d1116Of(key)!
    v.text = '污染'
    expect(r8d1116Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1116Of(bad)).toBeNull()
      expect(r8d1116Line(bad)).toBe('')
      expect(r8d1116Level(bad)).toBe(0)
      expect(isR8D1116(bad)).toBe(false)
    }
  })

  it('r8d1116Ids 与表键一致', () => {
    expect(r8d1116Ids()).toEqual(Object.keys(R8D1116))
  })

  it('r8d1116Level / isR8D1116 一致', () => {
    for (const key of Object.keys(R8D1116)) expect(r8d1116Level(key)).toBe(r8d1116Of(key)!.level)
    const hit = Object.keys(R8D1116).find((k) => r8d1116Level(k) >= 1)!
    expect(isR8D1116(hit)).toBe(true)
    expect(isR8D1116('nope')).toBe(false)
  })

  it('r8d1116Line 含文字', () => {
    const key = Object.keys(R8D1116)[0]
    expect(r8d1116Line(key)).toContain(r8d1116Of(key)!.text)
  })
})
