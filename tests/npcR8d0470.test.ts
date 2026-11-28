import { describe, it, expect } from 'vitest'
import { R8D0470, r8d0470Of, r8d0470Line, r8d0470Level, isR8D0470, r8d0470Ids } from '../shared/social/npcR8d0470'

describe('NPC 无畏气', () => {
  it('每人都有无畏气记录', () => {
    for (const key of Object.keys(R8D0470)) {
      const v = r8d0470Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0470Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0470)[0]
    const v = r8d0470Of(key)!
    v.text = '污染'
    expect(r8d0470Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0470Of(bad)).toBeNull()
      expect(r8d0470Line(bad)).toBe('')
      expect(r8d0470Level(bad)).toBe(0)
      expect(isR8D0470(bad)).toBe(false)
    }
  })

  it('r8d0470Ids 与表键一致', () => {
    expect(r8d0470Ids()).toEqual(Object.keys(R8D0470))
  })

  it('r8d0470Level / isR8D0470 一致', () => {
    for (const key of Object.keys(R8D0470)) expect(r8d0470Level(key)).toBe(r8d0470Of(key)!.level)
    const hit = Object.keys(R8D0470).find((k) => r8d0470Level(k) >= 5)!
    expect(isR8D0470(hit)).toBe(true)
    expect(isR8D0470('nope')).toBe(false)
  })

  it('r8d0470Line 含文字', () => {
    const key = Object.keys(R8D0470)[0]
    expect(r8d0470Line(key)).toContain(r8d0470Of(key)!.text)
  })
})
