import { describe, it, expect } from 'vitest'
import { R8D2228, r8d2228Of, r8d2228Line, r8d2228Level, isR8D2228, r8d2228Ids } from '../shared/social/npcR8d2228'

describe('NPC 老实态', () => {
  it('每人都有老实态记录', () => {
    for (const key of Object.keys(R8D2228)) {
      const v = r8d2228Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2228Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2228)[0]
    const v = r8d2228Of(key)!
    v.text = '污染'
    expect(r8d2228Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2228Of(bad)).toBeNull()
      expect(r8d2228Line(bad)).toBe('')
      expect(r8d2228Level(bad)).toBe(0)
      expect(isR8D2228(bad)).toBe(false)
    }
  })

  it('r8d2228Ids 与表键一致', () => {
    expect(r8d2228Ids()).toEqual(Object.keys(R8D2228))
  })

  it('r8d2228Level / isR8D2228 一致', () => {
    for (const key of Object.keys(R8D2228)) expect(r8d2228Level(key)).toBe(r8d2228Of(key)!.level)
    const hit = Object.keys(R8D2228).find((k) => r8d2228Level(k) >= 3)!
    expect(isR8D2228(hit)).toBe(true)
    expect(isR8D2228('nope')).toBe(false)
  })

  it('r8d2228Line 含文字', () => {
    const key = Object.keys(R8D2228)[0]
    expect(r8d2228Line(key)).toContain(r8d2228Of(key)!.text)
  })
})
