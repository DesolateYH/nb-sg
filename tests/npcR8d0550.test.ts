import { describe, it, expect } from 'vitest'
import { R8D0550, r8d0550Of, r8d0550Line, r8d0550Level, isR8D0550, r8d0550Ids } from '../shared/social/npcR8d0550'

describe('NPC 世故神', () => {
  it('每人都有世故神记录', () => {
    for (const key of Object.keys(R8D0550)) {
      const v = r8d0550Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0550Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0550)[0]
    const v = r8d0550Of(key)!
    v.text = '污染'
    expect(r8d0550Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0550Of(bad)).toBeNull()
      expect(r8d0550Line(bad)).toBe('')
      expect(r8d0550Level(bad)).toBe(0)
      expect(isR8D0550(bad)).toBe(false)
    }
  })

  it('r8d0550Ids 与表键一致', () => {
    expect(r8d0550Ids()).toEqual(Object.keys(R8D0550))
  })

  it('r8d0550Level / isR8D0550 一致', () => {
    for (const key of Object.keys(R8D0550)) expect(r8d0550Level(key)).toBe(r8d0550Of(key)!.level)
    const hit = Object.keys(R8D0550).find((k) => r8d0550Level(k) >= 5)!
    expect(isR8D0550(hit)).toBe(true)
    expect(isR8D0550('nope')).toBe(false)
  })

  it('r8d0550Line 含文字', () => {
    const key = Object.keys(R8D0550)[0]
    expect(r8d0550Line(key)).toContain(r8d0550Of(key)!.text)
  })
})
