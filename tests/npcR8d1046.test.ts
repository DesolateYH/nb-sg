import { describe, it, expect } from 'vitest'
import { R8D1046, r8d1046Of, r8d1046Line, r8d1046Level, isR8D1046, r8d1046Ids } from '../shared/social/npcR8d1046'

describe('NPC 机警志', () => {
  it('每人都有机警志记录', () => {
    for (const key of Object.keys(R8D1046)) {
      const v = r8d1046Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1046Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1046)[0]
    const v = r8d1046Of(key)!
    v.text = '污染'
    expect(r8d1046Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1046Of(bad)).toBeNull()
      expect(r8d1046Line(bad)).toBe('')
      expect(r8d1046Level(bad)).toBe(0)
      expect(isR8D1046(bad)).toBe(false)
    }
  })

  it('r8d1046Ids 与表键一致', () => {
    expect(r8d1046Ids()).toEqual(Object.keys(R8D1046))
  })

  it('r8d1046Level / isR8D1046 一致', () => {
    for (const key of Object.keys(R8D1046)) expect(r8d1046Level(key)).toBe(r8d1046Of(key)!.level)
    const hit = Object.keys(R8D1046).find((k) => r8d1046Level(k) >= 1)!
    expect(isR8D1046(hit)).toBe(true)
    expect(isR8D1046('nope')).toBe(false)
  })

  it('r8d1046Line 含文字', () => {
    const key = Object.keys(R8D1046)[0]
    expect(r8d1046Line(key)).toContain(r8d1046Of(key)!.text)
  })
})
