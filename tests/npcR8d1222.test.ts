import { describe, it, expect } from 'vitest'
import { R8D1222, r8d1222Of, r8d1222Line, r8d1222Level, isR8D1222, r8d1222Ids } from '../shared/social/npcR8d1222'

describe('NPC 严谨意', () => {
  it('每人都有严谨意记录', () => {
    for (const key of Object.keys(R8D1222)) {
      const v = r8d1222Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1222Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1222)[0]
    const v = r8d1222Of(key)!
    v.text = '污染'
    expect(r8d1222Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1222Of(bad)).toBeNull()
      expect(r8d1222Line(bad)).toBe('')
      expect(r8d1222Level(bad)).toBe(0)
      expect(isR8D1222(bad)).toBe(false)
    }
  })

  it('r8d1222Ids 与表键一致', () => {
    expect(r8d1222Ids()).toEqual(Object.keys(R8D1222))
  })

  it('r8d1222Level / isR8D1222 一致', () => {
    for (const key of Object.keys(R8D1222)) expect(r8d1222Level(key)).toBe(r8d1222Of(key)!.level)
    const hit = Object.keys(R8D1222).find((k) => r8d1222Level(k) >= 2)!
    expect(isR8D1222(hit)).toBe(true)
    expect(isR8D1222('nope')).toBe(false)
  })

  it('r8d1222Line 含文字', () => {
    const key = Object.keys(R8D1222)[0]
    expect(r8d1222Line(key)).toContain(r8d1222Of(key)!.text)
  })
})
