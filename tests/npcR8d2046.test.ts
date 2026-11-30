import { describe, it, expect } from 'vitest'
import { R8D2046, r8d2046Of, r8d2046Line, r8d2046Level, isR8D2046, r8d2046Ids } from '../shared/social/npcR8d2046'

describe('NPC 机警风', () => {
  it('每人都有机警风记录', () => {
    for (const key of Object.keys(R8D2046)) {
      const v = r8d2046Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2046Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2046)[0]
    const v = r8d2046Of(key)!
    v.text = '污染'
    expect(r8d2046Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2046Of(bad)).toBeNull()
      expect(r8d2046Line(bad)).toBe('')
      expect(r8d2046Level(bad)).toBe(0)
      expect(isR8D2046(bad)).toBe(false)
    }
  })

  it('r8d2046Ids 与表键一致', () => {
    expect(r8d2046Ids()).toEqual(Object.keys(R8D2046))
  })

  it('r8d2046Level / isR8D2046 一致', () => {
    for (const key of Object.keys(R8D2046)) expect(r8d2046Level(key)).toBe(r8d2046Of(key)!.level)
    const hit = Object.keys(R8D2046).find((k) => r8d2046Level(k) >= 1)!
    expect(isR8D2046(hit)).toBe(true)
    expect(isR8D2046('nope')).toBe(false)
  })

  it('r8d2046Line 含文字', () => {
    const key = Object.keys(R8D2046)[0]
    expect(r8d2046Line(key)).toContain(r8d2046Of(key)!.text)
  })
})
