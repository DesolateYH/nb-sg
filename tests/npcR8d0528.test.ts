import { describe, it, expect } from 'vitest'
import { R8D0528, r8d0528Of, r8d0528Line, r8d0528Level, isR8D0528, r8d0528Ids } from '../shared/social/npcR8d0528'

describe('NPC 老实神', () => {
  it('每人都有老实神记录', () => {
    for (const key of Object.keys(R8D0528)) {
      const v = r8d0528Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0528Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0528)[0]
    const v = r8d0528Of(key)!
    v.text = '污染'
    expect(r8d0528Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0528Of(bad)).toBeNull()
      expect(r8d0528Line(bad)).toBe('')
      expect(r8d0528Level(bad)).toBe(0)
      expect(isR8D0528(bad)).toBe(false)
    }
  })

  it('r8d0528Ids 与表键一致', () => {
    expect(r8d0528Ids()).toEqual(Object.keys(R8D0528))
  })

  it('r8d0528Level / isR8D0528 一致', () => {
    for (const key of Object.keys(R8D0528)) expect(r8d0528Level(key)).toBe(r8d0528Of(key)!.level)
    const hit = Object.keys(R8D0528).find((k) => r8d0528Level(k) >= 3)!
    expect(isR8D0528(hit)).toBe(true)
    expect(isR8D0528('nope')).toBe(false)
  })

  it('r8d0528Line 含文字', () => {
    const key = Object.keys(R8D0528)[0]
    expect(r8d0528Line(key)).toContain(r8d0528Of(key)!.text)
  })
})
