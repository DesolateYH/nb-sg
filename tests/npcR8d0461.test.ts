import { describe, it, expect } from 'vitest'
import { R8D0461, r8d0461Of, r8d0461Line, r8d0461Level, isR8D0461, r8d0461Ids } from '../shared/social/npcR8d0461'

describe('NPC 幽默气', () => {
  it('每人都有幽默气记录', () => {
    for (const key of Object.keys(R8D0461)) {
      const v = r8d0461Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0461Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0461)[0]
    const v = r8d0461Of(key)!
    v.text = '污染'
    expect(r8d0461Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0461Of(bad)).toBeNull()
      expect(r8d0461Line(bad)).toBe('')
      expect(r8d0461Level(bad)).toBe(0)
      expect(isR8D0461(bad)).toBe(false)
    }
  })

  it('r8d0461Ids 与表键一致', () => {
    expect(r8d0461Ids()).toEqual(Object.keys(R8D0461))
  })

  it('r8d0461Level / isR8D0461 一致', () => {
    for (const key of Object.keys(R8D0461)) expect(r8d0461Level(key)).toBe(r8d0461Of(key)!.level)
    const hit = Object.keys(R8D0461).find((k) => r8d0461Level(k) >= 1)!
    expect(isR8D0461(hit)).toBe(true)
    expect(isR8D0461('nope')).toBe(false)
  })

  it('r8d0461Line 含文字', () => {
    const key = Object.keys(R8D0461)[0]
    expect(r8d0461Line(key)).toContain(r8d0461Of(key)!.text)
  })
})
