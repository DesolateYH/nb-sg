import { describe, it, expect } from 'vitest'
import { R8D0503, r8d0503Of, r8d0503Line, r8d0503Level, isR8D0503, r8d0503Ids } from '../shared/social/npcR8d0503'

describe('NPC 机敏神', () => {
  it('每人都有机敏神记录', () => {
    for (const key of Object.keys(R8D0503)) {
      const v = r8d0503Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0503Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0503)[0]
    const v = r8d0503Of(key)!
    v.text = '污染'
    expect(r8d0503Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0503Of(bad)).toBeNull()
      expect(r8d0503Line(bad)).toBe('')
      expect(r8d0503Level(bad)).toBe(0)
      expect(isR8D0503(bad)).toBe(false)
    }
  })

  it('r8d0503Ids 与表键一致', () => {
    expect(r8d0503Ids()).toEqual(Object.keys(R8D0503))
  })

  it('r8d0503Level / isR8D0503 一致', () => {
    for (const key of Object.keys(R8D0503)) expect(r8d0503Level(key)).toBe(r8d0503Of(key)!.level)
    const hit = Object.keys(R8D0503).find((k) => r8d0503Level(k) >= 3)!
    expect(isR8D0503(hit)).toBe(true)
    expect(isR8D0503('nope')).toBe(false)
  })

  it('r8d0503Line 含文字', () => {
    const key = Object.keys(R8D0503)[0]
    expect(r8d0503Line(key)).toContain(r8d0503Of(key)!.text)
  })
})
