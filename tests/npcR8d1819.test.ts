import { describe, it, expect } from 'vitest'
import { R8D1819, r8d1819Of, r8d1819Line, r8d1819Level, isR8D1819, r8d1819Ids } from '../shared/social/npcR8d1819'

describe('NPC 勤快格', () => {
  it('每人都有勤快格记录', () => {
    for (const key of Object.keys(R8D1819)) {
      const v = r8d1819Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1819Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1819)[0]
    const v = r8d1819Of(key)!
    v.text = '污染'
    expect(r8d1819Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1819Of(bad)).toBeNull()
      expect(r8d1819Line(bad)).toBe('')
      expect(r8d1819Level(bad)).toBe(0)
      expect(isR8D1819(bad)).toBe(false)
    }
  })

  it('r8d1819Ids 与表键一致', () => {
    expect(r8d1819Ids()).toEqual(Object.keys(R8D1819))
  })

  it('r8d1819Level / isR8D1819 一致', () => {
    for (const key of Object.keys(R8D1819)) expect(r8d1819Level(key)).toBe(r8d1819Of(key)!.level)
    const hit = Object.keys(R8D1819).find((k) => r8d1819Level(k) >= 4)!
    expect(isR8D1819(hit)).toBe(true)
    expect(isR8D1819('nope')).toBe(false)
  })

  it('r8d1819Line 含文字', () => {
    const key = Object.keys(R8D1819)[0]
    expect(r8d1819Line(key)).toContain(r8d1819Of(key)!.text)
  })
})
