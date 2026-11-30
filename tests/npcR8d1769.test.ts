import { describe, it, expect } from 'vitest'
import { R8D1769, r8d1769Of, r8d1769Line, r8d1769Level, isR8D1769, r8d1769Ids } from '../shared/social/npcR8d1769'

describe('NPC 英勇品', () => {
  it('每人都有英勇品记录', () => {
    for (const key of Object.keys(R8D1769)) {
      const v = r8d1769Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1769Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1769)[0]
    const v = r8d1769Of(key)!
    v.text = '污染'
    expect(r8d1769Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1769Of(bad)).toBeNull()
      expect(r8d1769Line(bad)).toBe('')
      expect(r8d1769Level(bad)).toBe(0)
      expect(isR8D1769(bad)).toBe(false)
    }
  })

  it('r8d1769Ids 与表键一致', () => {
    expect(r8d1769Ids()).toEqual(Object.keys(R8D1769))
  })

  it('r8d1769Level / isR8D1769 一致', () => {
    for (const key of Object.keys(R8D1769)) expect(r8d1769Level(key)).toBe(r8d1769Of(key)!.level)
    const hit = Object.keys(R8D1769).find((k) => r8d1769Level(k) >= 4)!
    expect(isR8D1769(hit)).toBe(true)
    expect(isR8D1769('nope')).toBe(false)
  })

  it('r8d1769Line 含文字', () => {
    const key = Object.keys(R8D1769)[0]
    expect(r8d1769Line(key)).toContain(r8d1769Of(key)!.text)
  })
})
