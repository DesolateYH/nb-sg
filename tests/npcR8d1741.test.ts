import { describe, it, expect } from 'vitest'
import { R8D1741, r8d1741Of, r8d1741Line, r8d1741Level, isR8D1741, r8d1741Ids } from '../shared/social/npcR8d1741'

describe('NPC 谦逊品', () => {
  it('每人都有谦逊品记录', () => {
    for (const key of Object.keys(R8D1741)) {
      const v = r8d1741Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1741Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1741)[0]
    const v = r8d1741Of(key)!
    v.text = '污染'
    expect(r8d1741Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1741Of(bad)).toBeNull()
      expect(r8d1741Line(bad)).toBe('')
      expect(r8d1741Level(bad)).toBe(0)
      expect(isR8D1741(bad)).toBe(false)
    }
  })

  it('r8d1741Ids 与表键一致', () => {
    expect(r8d1741Ids()).toEqual(Object.keys(R8D1741))
  })

  it('r8d1741Level / isR8D1741 一致', () => {
    for (const key of Object.keys(R8D1741)) expect(r8d1741Level(key)).toBe(r8d1741Of(key)!.level)
    const hit = Object.keys(R8D1741).find((k) => r8d1741Level(k) >= 1)!
    expect(isR8D1741(hit)).toBe(true)
    expect(isR8D1741('nope')).toBe(false)
  })

  it('r8d1741Line 含文字', () => {
    const key = Object.keys(R8D1741)[0]
    expect(r8d1741Line(key)).toContain(r8d1741Of(key)!.text)
  })
})
