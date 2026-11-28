import { describe, it, expect } from 'vitest'
import { R8D0504, r8d0504Of, r8d0504Line, r8d0504Level, isR8D0504, r8d0504Ids } from '../shared/social/npcR8d0504'

describe('NPC 伶俐神', () => {
  it('每人都有伶俐神记录', () => {
    for (const key of Object.keys(R8D0504)) {
      const v = r8d0504Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0504Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0504)[0]
    const v = r8d0504Of(key)!
    v.text = '污染'
    expect(r8d0504Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0504Of(bad)).toBeNull()
      expect(r8d0504Line(bad)).toBe('')
      expect(r8d0504Level(bad)).toBe(0)
      expect(isR8D0504(bad)).toBe(false)
    }
  })

  it('r8d0504Ids 与表键一致', () => {
    expect(r8d0504Ids()).toEqual(Object.keys(R8D0504))
  })

  it('r8d0504Level / isR8D0504 一致', () => {
    for (const key of Object.keys(R8D0504)) expect(r8d0504Level(key)).toBe(r8d0504Of(key)!.level)
    const hit = Object.keys(R8D0504).find((k) => r8d0504Level(k) >= 4)!
    expect(isR8D0504(hit)).toBe(true)
    expect(isR8D0504('nope')).toBe(false)
  })

  it('r8d0504Line 含文字', () => {
    const key = Object.keys(R8D0504)[0]
    expect(r8d0504Line(key)).toContain(r8d0504Of(key)!.text)
  })
})
