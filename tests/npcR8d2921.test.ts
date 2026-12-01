import { describe, it, expect } from 'vitest'
import { R8D2921, r8d2921Of, r8d2921Line, r8d2921Level, isR8D2921, r8d2921Ids } from '../shared/social/npcR8d2921'

describe('NPC 认真穆', () => {
  it('每人都有认真穆记录', () => {
    for (const key of Object.keys(R8D2921)) {
      const v = r8d2921Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2921Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2921)[0]
    const v = r8d2921Of(key)!
    v.text = '污染'
    expect(r8d2921Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2921Of(bad)).toBeNull()
      expect(r8d2921Line(bad)).toBe('')
      expect(r8d2921Level(bad)).toBe(0)
      expect(isR8D2921(bad)).toBe(false)
    }
  })

  it('r8d2921Ids 与表键一致', () => {
    expect(r8d2921Ids()).toEqual(Object.keys(R8D2921))
  })

  it('r8d2921Level / isR8D2921 一致', () => {
    for (const key of Object.keys(R8D2921)) expect(r8d2921Level(key)).toBe(r8d2921Of(key)!.level)
    const hit = Object.keys(R8D2921).find((k) => r8d2921Level(k) >= 1)!
    expect(isR8D2921(hit)).toBe(true)
    expect(isR8D2921('nope')).toBe(false)
  })

  it('r8d2921Line 含文字', () => {
    const key = Object.keys(R8D2921)[0]
    expect(r8d2921Line(key)).toContain(r8d2921Of(key)!.text)
  })
})
