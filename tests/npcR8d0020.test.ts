import { describe, it, expect } from 'vitest'
import { R8D0020, r8d0020Of, r8d0020Line, r8d0020Level, isR8D0020, r8d0020Ids } from '../shared/social/npcR8d0020'

describe('NPC 刻苦度', () => {
  it('每人都有刻苦度记录', () => {
    for (const key of Object.keys(R8D0020)) {
      const v = r8d0020Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0020Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0020)[0]
    const v = r8d0020Of(key)!
    v.text = '污染'
    expect(r8d0020Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0020Of(bad)).toBeNull()
      expect(r8d0020Line(bad)).toBe('')
      expect(r8d0020Level(bad)).toBe(0)
      expect(isR8D0020(bad)).toBe(false)
    }
  })

  it('r8d0020Ids 与表键一致', () => {
    expect(r8d0020Ids()).toEqual(Object.keys(R8D0020))
  })

  it('r8d0020Level / isR8D0020 一致', () => {
    for (const key of Object.keys(R8D0020)) expect(r8d0020Level(key)).toBe(r8d0020Of(key)!.level)
    const hit = Object.keys(R8D0020).find((k) => r8d0020Level(k) >= 5)!
    expect(isR8D0020(hit)).toBe(true)
    expect(isR8D0020('nope')).toBe(false)
  })

  it('r8d0020Line 含文字', () => {
    const key = Object.keys(R8D0020)[0]
    expect(r8d0020Line(key)).toContain(r8d0020Of(key)!.text)
  })
})
