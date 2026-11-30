import { describe, it, expect } from 'vitest'
import { R8D1020, r8d1020Of, r8d1020Line, r8d1020Level, isR8D1020, r8d1020Ids } from '../shared/social/npcR8d1020'

describe('NPC 刻苦志', () => {
  it('每人都有刻苦志记录', () => {
    for (const key of Object.keys(R8D1020)) {
      const v = r8d1020Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1020Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1020)[0]
    const v = r8d1020Of(key)!
    v.text = '污染'
    expect(r8d1020Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1020Of(bad)).toBeNull()
      expect(r8d1020Line(bad)).toBe('')
      expect(r8d1020Level(bad)).toBe(0)
      expect(isR8D1020(bad)).toBe(false)
    }
  })

  it('r8d1020Ids 与表键一致', () => {
    expect(r8d1020Ids()).toEqual(Object.keys(R8D1020))
  })

  it('r8d1020Level / isR8D1020 一致', () => {
    for (const key of Object.keys(R8D1020)) expect(r8d1020Level(key)).toBe(r8d1020Of(key)!.level)
    const hit = Object.keys(R8D1020).find((k) => r8d1020Level(k) >= 5)!
    expect(isR8D1020(hit)).toBe(true)
    expect(isR8D1020('nope')).toBe(false)
  })

  it('r8d1020Line 含文字', () => {
    const key = Object.keys(R8D1020)[0]
    expect(r8d1020Line(key)).toContain(r8d1020Of(key)!.text)
  })
})
