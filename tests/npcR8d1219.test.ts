import { describe, it, expect } from 'vitest'
import { R8D1219, r8d1219Of, r8d1219Line, r8d1219Level, isR8D1219, r8d1219Ids } from '../shared/social/npcR8d1219'

describe('NPC 勤快意', () => {
  it('每人都有勤快意记录', () => {
    for (const key of Object.keys(R8D1219)) {
      const v = r8d1219Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1219Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1219)[0]
    const v = r8d1219Of(key)!
    v.text = '污染'
    expect(r8d1219Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1219Of(bad)).toBeNull()
      expect(r8d1219Line(bad)).toBe('')
      expect(r8d1219Level(bad)).toBe(0)
      expect(isR8D1219(bad)).toBe(false)
    }
  })

  it('r8d1219Ids 与表键一致', () => {
    expect(r8d1219Ids()).toEqual(Object.keys(R8D1219))
  })

  it('r8d1219Level / isR8D1219 一致', () => {
    for (const key of Object.keys(R8D1219)) expect(r8d1219Level(key)).toBe(r8d1219Of(key)!.level)
    const hit = Object.keys(R8D1219).find((k) => r8d1219Level(k) >= 4)!
    expect(isR8D1219(hit)).toBe(true)
    expect(isR8D1219('nope')).toBe(false)
  })

  it('r8d1219Line 含文字', () => {
    const key = Object.keys(R8D1219)[0]
    expect(r8d1219Line(key)).toContain(r8d1219Of(key)!.text)
  })
})
