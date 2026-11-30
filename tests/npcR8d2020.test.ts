import { describe, it, expect } from 'vitest'
import { R8D2020, r8d2020Of, r8d2020Line, r8d2020Level, isR8D2020, r8d2020Ids } from '../shared/social/npcR8d2020'

describe('NPC 刻苦风', () => {
  it('每人都有刻苦风记录', () => {
    for (const key of Object.keys(R8D2020)) {
      const v = r8d2020Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2020Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2020)[0]
    const v = r8d2020Of(key)!
    v.text = '污染'
    expect(r8d2020Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2020Of(bad)).toBeNull()
      expect(r8d2020Line(bad)).toBe('')
      expect(r8d2020Level(bad)).toBe(0)
      expect(isR8D2020(bad)).toBe(false)
    }
  })

  it('r8d2020Ids 与表键一致', () => {
    expect(r8d2020Ids()).toEqual(Object.keys(R8D2020))
  })

  it('r8d2020Level / isR8D2020 一致', () => {
    for (const key of Object.keys(R8D2020)) expect(r8d2020Level(key)).toBe(r8d2020Of(key)!.level)
    const hit = Object.keys(R8D2020).find((k) => r8d2020Level(k) >= 5)!
    expect(isR8D2020(hit)).toBe(true)
    expect(isR8D2020('nope')).toBe(false)
  })

  it('r8d2020Line 含文字', () => {
    const key = Object.keys(R8D2020)[0]
    expect(r8d2020Line(key)).toContain(r8d2020Of(key)!.text)
  })
})
