import { describe, it, expect } from 'vitest'
import { R8D1011, r8d1011Of, r8d1011Line, r8d1011Level, isR8D1011, r8d1011Ids } from '../shared/social/npcR8d1011'

describe('NPC 从容志', () => {
  it('每人都有从容志记录', () => {
    for (const key of Object.keys(R8D1011)) {
      const v = r8d1011Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1011Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1011)[0]
    const v = r8d1011Of(key)!
    v.text = '污染'
    expect(r8d1011Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1011Of(bad)).toBeNull()
      expect(r8d1011Line(bad)).toBe('')
      expect(r8d1011Level(bad)).toBe(0)
      expect(isR8D1011(bad)).toBe(false)
    }
  })

  it('r8d1011Ids 与表键一致', () => {
    expect(r8d1011Ids()).toEqual(Object.keys(R8D1011))
  })

  it('r8d1011Level / isR8D1011 一致', () => {
    for (const key of Object.keys(R8D1011)) expect(r8d1011Level(key)).toBe(r8d1011Of(key)!.level)
    const hit = Object.keys(R8D1011).find((k) => r8d1011Level(k) >= 1)!
    expect(isR8D1011(hit)).toBe(true)
    expect(isR8D1011('nope')).toBe(false)
  })

  it('r8d1011Line 含文字', () => {
    const key = Object.keys(R8D1011)[0]
    expect(r8d1011Line(key)).toContain(r8d1011Of(key)!.text)
  })
})
