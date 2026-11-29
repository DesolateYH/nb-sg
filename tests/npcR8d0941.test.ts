import { describe, it, expect } from 'vitest'
import { R8D0941, r8d0941Of, r8d0941Line, r8d0941Level, isR8D0941, r8d0941Ids } from '../shared/social/npcR8d0941'

describe('NPC 谦逊锋', () => {
  it('每人都有谦逊锋记录', () => {
    for (const key of Object.keys(R8D0941)) {
      const v = r8d0941Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0941Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0941)[0]
    const v = r8d0941Of(key)!
    v.text = '污染'
    expect(r8d0941Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0941Of(bad)).toBeNull()
      expect(r8d0941Line(bad)).toBe('')
      expect(r8d0941Level(bad)).toBe(0)
      expect(isR8D0941(bad)).toBe(false)
    }
  })

  it('r8d0941Ids 与表键一致', () => {
    expect(r8d0941Ids()).toEqual(Object.keys(R8D0941))
  })

  it('r8d0941Level / isR8D0941 一致', () => {
    for (const key of Object.keys(R8D0941)) expect(r8d0941Level(key)).toBe(r8d0941Of(key)!.level)
    const hit = Object.keys(R8D0941).find((k) => r8d0941Level(k) >= 1)!
    expect(isR8D0941(hit)).toBe(true)
    expect(isR8D0941('nope')).toBe(false)
  })

  it('r8d0941Line 含文字', () => {
    const key = Object.keys(R8D0941)[0]
    expect(r8d0941Line(key)).toContain(r8d0941Of(key)!.text)
  })
})
