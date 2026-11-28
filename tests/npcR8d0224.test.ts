import { describe, it, expect } from 'vitest'
import { R8D0224, r8d0224Of, r8d0224Line, r8d0224Level, isR8D0224, r8d0224Ids } from '../shared/social/npcR8d0224'

describe('NPC 细心性', () => {
  it('每人都有细心性记录', () => {
    for (const key of Object.keys(R8D0224)) {
      const v = r8d0224Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0224Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0224)[0]
    const v = r8d0224Of(key)!
    v.text = '污染'
    expect(r8d0224Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0224Of(bad)).toBeNull()
      expect(r8d0224Line(bad)).toBe('')
      expect(r8d0224Level(bad)).toBe(0)
      expect(isR8D0224(bad)).toBe(false)
    }
  })

  it('r8d0224Ids 与表键一致', () => {
    expect(r8d0224Ids()).toEqual(Object.keys(R8D0224))
  })

  it('r8d0224Level / isR8D0224 一致', () => {
    for (const key of Object.keys(R8D0224)) expect(r8d0224Level(key)).toBe(r8d0224Of(key)!.level)
    const hit = Object.keys(R8D0224).find((k) => r8d0224Level(k) >= 4)!
    expect(isR8D0224(hit)).toBe(true)
    expect(isR8D0224('nope')).toBe(false)
  })

  it('r8d0224Line 含文字', () => {
    const key = Object.keys(R8D0224)[0]
    expect(r8d0224Line(key)).toContain(r8d0224Of(key)!.text)
  })
})
