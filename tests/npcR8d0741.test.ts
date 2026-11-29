import { describe, it, expect } from 'vitest'
import { R8D0741, r8d0741Of, r8d0741Line, r8d0741Level, isR8D0741, r8d0741Ids } from '../shared/social/npcR8d0741'

describe('NPC 谦逊骨', () => {
  it('每人都有谦逊骨记录', () => {
    for (const key of Object.keys(R8D0741)) {
      const v = r8d0741Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0741Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0741)[0]
    const v = r8d0741Of(key)!
    v.text = '污染'
    expect(r8d0741Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0741Of(bad)).toBeNull()
      expect(r8d0741Line(bad)).toBe('')
      expect(r8d0741Level(bad)).toBe(0)
      expect(isR8D0741(bad)).toBe(false)
    }
  })

  it('r8d0741Ids 与表键一致', () => {
    expect(r8d0741Ids()).toEqual(Object.keys(R8D0741))
  })

  it('r8d0741Level / isR8D0741 一致', () => {
    for (const key of Object.keys(R8D0741)) expect(r8d0741Level(key)).toBe(r8d0741Of(key)!.level)
    const hit = Object.keys(R8D0741).find((k) => r8d0741Level(k) >= 1)!
    expect(isR8D0741(hit)).toBe(true)
    expect(isR8D0741('nope')).toBe(false)
  })

  it('r8d0741Line 含文字', () => {
    const key = Object.keys(R8D0741)[0]
    expect(r8d0741Line(key)).toContain(r8d0741Of(key)!.text)
  })
})
