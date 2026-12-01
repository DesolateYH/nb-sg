import { describe, it, expect } from 'vitest'
import { R8D2741, r8d2741Of, r8d2741Line, r8d2741Level, isR8D2741, r8d2741Ids } from '../shared/social/npcR8d2741'

describe('NPC 谦逊朗', () => {
  it('每人都有谦逊朗记录', () => {
    for (const key of Object.keys(R8D2741)) {
      const v = r8d2741Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2741Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2741)[0]
    const v = r8d2741Of(key)!
    v.text = '污染'
    expect(r8d2741Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2741Of(bad)).toBeNull()
      expect(r8d2741Line(bad)).toBe('')
      expect(r8d2741Level(bad)).toBe(0)
      expect(isR8D2741(bad)).toBe(false)
    }
  })

  it('r8d2741Ids 与表键一致', () => {
    expect(r8d2741Ids()).toEqual(Object.keys(R8D2741))
  })

  it('r8d2741Level / isR8D2741 一致', () => {
    for (const key of Object.keys(R8D2741)) expect(r8d2741Level(key)).toBe(r8d2741Of(key)!.level)
    const hit = Object.keys(R8D2741).find((k) => r8d2741Level(k) >= 1)!
    expect(isR8D2741(hit)).toBe(true)
    expect(isR8D2741('nope')).toBe(false)
  })

  it('r8d2741Line 含文字', () => {
    const key = Object.keys(R8D2741)[0]
    expect(r8d2741Line(key)).toContain(r8d2741Of(key)!.text)
  })
})
