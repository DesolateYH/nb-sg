import { describe, it, expect } from 'vitest'
import { R8D0600, r8d0600Of, r8d0600Line, r8d0600Level, isR8D0600, r8d0600Ids } from '../shared/social/npcR8d0600'

describe('NPC 灵巧神', () => {
  it('每人都有灵巧神记录', () => {
    for (const key of Object.keys(R8D0600)) {
      const v = r8d0600Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0600Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0600)[0]
    const v = r8d0600Of(key)!
    v.text = '污染'
    expect(r8d0600Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0600Of(bad)).toBeNull()
      expect(r8d0600Line(bad)).toBe('')
      expect(r8d0600Level(bad)).toBe(0)
      expect(isR8D0600(bad)).toBe(false)
    }
  })

  it('r8d0600Ids 与表键一致', () => {
    expect(r8d0600Ids()).toEqual(Object.keys(R8D0600))
  })

  it('r8d0600Level / isR8D0600 一致', () => {
    for (const key of Object.keys(R8D0600)) expect(r8d0600Level(key)).toBe(r8d0600Of(key)!.level)
    const hit = Object.keys(R8D0600).find((k) => r8d0600Level(k) >= 5)!
    expect(isR8D0600(hit)).toBe(true)
    expect(isR8D0600('nope')).toBe(false)
  })

  it('r8d0600Line 含文字', () => {
    const key = Object.keys(R8D0600)[0]
    expect(r8d0600Line(key)).toContain(r8d0600Of(key)!.text)
  })
})
