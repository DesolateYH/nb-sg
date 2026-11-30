import { describe, it, expect } from 'vitest'
import { R8D2116, r8d2116Of, r8d2116Line, r8d2116Level, isR8D2116, r8d2116Ids } from '../shared/social/npcR8d2116'

describe('NPC 倔强姿', () => {
  it('每人都有倔强姿记录', () => {
    for (const key of Object.keys(R8D2116)) {
      const v = r8d2116Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2116Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2116)[0]
    const v = r8d2116Of(key)!
    v.text = '污染'
    expect(r8d2116Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2116Of(bad)).toBeNull()
      expect(r8d2116Line(bad)).toBe('')
      expect(r8d2116Level(bad)).toBe(0)
      expect(isR8D2116(bad)).toBe(false)
    }
  })

  it('r8d2116Ids 与表键一致', () => {
    expect(r8d2116Ids()).toEqual(Object.keys(R8D2116))
  })

  it('r8d2116Level / isR8D2116 一致', () => {
    for (const key of Object.keys(R8D2116)) expect(r8d2116Level(key)).toBe(r8d2116Of(key)!.level)
    const hit = Object.keys(R8D2116).find((k) => r8d2116Level(k) >= 1)!
    expect(isR8D2116(hit)).toBe(true)
    expect(isR8D2116('nope')).toBe(false)
  })

  it('r8d2116Line 含文字', () => {
    const key = Object.keys(R8D2116)[0]
    expect(r8d2116Line(key)).toContain(r8d2116Of(key)!.text)
  })
})
