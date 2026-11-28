import { describe, it, expect } from 'vitest'
import { R8D0046, r8d0046Of, r8d0046Line, r8d0046Level, isR8D0046, r8d0046Ids } from '../shared/social/npcR8d0046'

describe('NPC 机警度', () => {
  it('每人都有机警度记录', () => {
    for (const key of Object.keys(R8D0046)) {
      const v = r8d0046Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0046Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0046)[0]
    const v = r8d0046Of(key)!
    v.text = '污染'
    expect(r8d0046Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0046Of(bad)).toBeNull()
      expect(r8d0046Line(bad)).toBe('')
      expect(r8d0046Level(bad)).toBe(0)
      expect(isR8D0046(bad)).toBe(false)
    }
  })

  it('r8d0046Ids 与表键一致', () => {
    expect(r8d0046Ids()).toEqual(Object.keys(R8D0046))
  })

  it('r8d0046Level / isR8D0046 一致', () => {
    for (const key of Object.keys(R8D0046)) expect(r8d0046Level(key)).toBe(r8d0046Of(key)!.level)
    const hit = Object.keys(R8D0046).find((k) => r8d0046Level(k) >= 1)!
    expect(isR8D0046(hit)).toBe(true)
    expect(isR8D0046('nope')).toBe(false)
  })

  it('r8d0046Line 含文字', () => {
    const key = Object.keys(R8D0046)[0]
    expect(r8d0046Line(key)).toContain(r8d0046Of(key)!.text)
  })
})
