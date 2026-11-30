import { describe, it, expect } from 'vitest'
import { R8D1224, r8d1224Of, r8d1224Line, r8d1224Level, isR8D1224, r8d1224Ids } from '../shared/social/npcR8d1224'

describe('NPC 细心意', () => {
  it('每人都有细心意记录', () => {
    for (const key of Object.keys(R8D1224)) {
      const v = r8d1224Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1224Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1224)[0]
    const v = r8d1224Of(key)!
    v.text = '污染'
    expect(r8d1224Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1224Of(bad)).toBeNull()
      expect(r8d1224Line(bad)).toBe('')
      expect(r8d1224Level(bad)).toBe(0)
      expect(isR8D1224(bad)).toBe(false)
    }
  })

  it('r8d1224Ids 与表键一致', () => {
    expect(r8d1224Ids()).toEqual(Object.keys(R8D1224))
  })

  it('r8d1224Level / isR8D1224 一致', () => {
    for (const key of Object.keys(R8D1224)) expect(r8d1224Level(key)).toBe(r8d1224Of(key)!.level)
    const hit = Object.keys(R8D1224).find((k) => r8d1224Level(k) >= 4)!
    expect(isR8D1224(hit)).toBe(true)
    expect(isR8D1224('nope')).toBe(false)
  })

  it('r8d1224Line 含文字', () => {
    const key = Object.keys(R8D1224)[0]
    expect(r8d1224Line(key)).toContain(r8d1224Of(key)!.text)
  })
})
