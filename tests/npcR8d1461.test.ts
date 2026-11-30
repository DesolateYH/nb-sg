import { describe, it, expect } from 'vitest'
import { R8D1461, r8d1461Of, r8d1461Line, r8d1461Level, isR8D1461, r8d1461Ids } from '../shared/social/npcR8d1461'

describe('NPC 幽默思', () => {
  it('每人都有幽默思记录', () => {
    for (const key of Object.keys(R8D1461)) {
      const v = r8d1461Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1461Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1461)[0]
    const v = r8d1461Of(key)!
    v.text = '污染'
    expect(r8d1461Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1461Of(bad)).toBeNull()
      expect(r8d1461Line(bad)).toBe('')
      expect(r8d1461Level(bad)).toBe(0)
      expect(isR8D1461(bad)).toBe(false)
    }
  })

  it('r8d1461Ids 与表键一致', () => {
    expect(r8d1461Ids()).toEqual(Object.keys(R8D1461))
  })

  it('r8d1461Level / isR8D1461 一致', () => {
    for (const key of Object.keys(R8D1461)) expect(r8d1461Level(key)).toBe(r8d1461Of(key)!.level)
    const hit = Object.keys(R8D1461).find((k) => r8d1461Level(k) >= 1)!
    expect(isR8D1461(hit)).toBe(true)
    expect(isR8D1461('nope')).toBe(false)
  })

  it('r8d1461Line 含文字', () => {
    const key = Object.keys(R8D1461)[0]
    expect(r8d1461Line(key)).toContain(r8d1461Of(key)!.text)
  })
})
