import { describe, it, expect } from 'vitest'
import { R8D0468, r8d0468Of, r8d0468Line, r8d0468Level, isR8D0468, r8d0468Ids } from '../shared/social/npcR8d0468'

describe('NPC 勇猛气', () => {
  it('每人都有勇猛气记录', () => {
    for (const key of Object.keys(R8D0468)) {
      const v = r8d0468Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0468Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0468)[0]
    const v = r8d0468Of(key)!
    v.text = '污染'
    expect(r8d0468Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0468Of(bad)).toBeNull()
      expect(r8d0468Line(bad)).toBe('')
      expect(r8d0468Level(bad)).toBe(0)
      expect(isR8D0468(bad)).toBe(false)
    }
  })

  it('r8d0468Ids 与表键一致', () => {
    expect(r8d0468Ids()).toEqual(Object.keys(R8D0468))
  })

  it('r8d0468Level / isR8D0468 一致', () => {
    for (const key of Object.keys(R8D0468)) expect(r8d0468Level(key)).toBe(r8d0468Of(key)!.level)
    const hit = Object.keys(R8D0468).find((k) => r8d0468Level(k) >= 3)!
    expect(isR8D0468(hit)).toBe(true)
    expect(isR8D0468('nope')).toBe(false)
  })

  it('r8d0468Line 含文字', () => {
    const key = Object.keys(R8D0468)[0]
    expect(r8d0468Line(key)).toContain(r8d0468Of(key)!.text)
  })
})
