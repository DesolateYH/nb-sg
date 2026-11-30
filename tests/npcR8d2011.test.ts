import { describe, it, expect } from 'vitest'
import { R8D2011, r8d2011Of, r8d2011Line, r8d2011Level, isR8D2011, r8d2011Ids } from '../shared/social/npcR8d2011'

describe('NPC 从容风', () => {
  it('每人都有从容风记录', () => {
    for (const key of Object.keys(R8D2011)) {
      const v = r8d2011Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2011Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2011)[0]
    const v = r8d2011Of(key)!
    v.text = '污染'
    expect(r8d2011Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2011Of(bad)).toBeNull()
      expect(r8d2011Line(bad)).toBe('')
      expect(r8d2011Level(bad)).toBe(0)
      expect(isR8D2011(bad)).toBe(false)
    }
  })

  it('r8d2011Ids 与表键一致', () => {
    expect(r8d2011Ids()).toEqual(Object.keys(R8D2011))
  })

  it('r8d2011Level / isR8D2011 一致', () => {
    for (const key of Object.keys(R8D2011)) expect(r8d2011Level(key)).toBe(r8d2011Of(key)!.level)
    const hit = Object.keys(R8D2011).find((k) => r8d2011Level(k) >= 1)!
    expect(isR8D2011(hit)).toBe(true)
    expect(isR8D2011('nope')).toBe(false)
  })

  it('r8d2011Line 含文字', () => {
    const key = Object.keys(R8D2011)[0]
    expect(r8d2011Line(key)).toContain(r8d2011Of(key)!.text)
  })
})
