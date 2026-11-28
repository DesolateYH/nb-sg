import { describe, it, expect } from 'vitest'
import { R8D0011, r8d0011Of, r8d0011Line, r8d0011Level, isR8D0011, r8d0011Ids } from '../shared/social/npcR8d0011'

describe('NPC 从容度', () => {
  it('每人都有从容度记录', () => {
    for (const key of Object.keys(R8D0011)) {
      const v = r8d0011Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0011Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0011)[0]
    const v = r8d0011Of(key)!
    v.text = '污染'
    expect(r8d0011Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0011Of(bad)).toBeNull()
      expect(r8d0011Line(bad)).toBe('')
      expect(r8d0011Level(bad)).toBe(0)
      expect(isR8D0011(bad)).toBe(false)
    }
  })

  it('r8d0011Ids 与表键一致', () => {
    expect(r8d0011Ids()).toEqual(Object.keys(R8D0011))
  })

  it('r8d0011Level / isR8D0011 一致', () => {
    for (const key of Object.keys(R8D0011)) expect(r8d0011Level(key)).toBe(r8d0011Of(key)!.level)
    const hit = Object.keys(R8D0011).find((k) => r8d0011Level(k) >= 1)!
    expect(isR8D0011(hit)).toBe(true)
    expect(isR8D0011('nope')).toBe(false)
  })

  it('r8d0011Line 含文字', () => {
    const key = Object.keys(R8D0011)[0]
    expect(r8d0011Line(key)).toContain(r8d0011Of(key)!.text)
  })
})
