import { describe, it, expect } from 'vitest'
import { R8D0228, r8d0228Of, r8d0228Line, r8d0228Level, isR8D0228, r8d0228Ids } from '../shared/social/npcR8d0228'

describe('NPC 老实性', () => {
  it('每人都有老实性记录', () => {
    for (const key of Object.keys(R8D0228)) {
      const v = r8d0228Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0228Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0228)[0]
    const v = r8d0228Of(key)!
    v.text = '污染'
    expect(r8d0228Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0228Of(bad)).toBeNull()
      expect(r8d0228Line(bad)).toBe('')
      expect(r8d0228Level(bad)).toBe(0)
      expect(isR8D0228(bad)).toBe(false)
    }
  })

  it('r8d0228Ids 与表键一致', () => {
    expect(r8d0228Ids()).toEqual(Object.keys(R8D0228))
  })

  it('r8d0228Level / isR8D0228 一致', () => {
    for (const key of Object.keys(R8D0228)) expect(r8d0228Level(key)).toBe(r8d0228Of(key)!.level)
    const hit = Object.keys(R8D0228).find((k) => r8d0228Level(k) >= 3)!
    expect(isR8D0228(hit)).toBe(true)
    expect(isR8D0228('nope')).toBe(false)
  })

  it('r8d0228Line 含文字', () => {
    const key = Object.keys(R8D0228)[0]
    expect(r8d0228Line(key)).toContain(r8d0228Of(key)!.text)
  })
})
