import { describe, it, expect } from 'vitest'
import { R8D1383, r8d1383Of, r8d1383Line, r8d1383Level, isR8D1383, r8d1383Ids } from '../shared/social/npcR8d1383'

describe('NPC 勤俭念', () => {
  it('每人都有勤俭念记录', () => {
    for (const key of Object.keys(R8D1383)) {
      const v = r8d1383Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1383Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1383)[0]
    const v = r8d1383Of(key)!
    v.text = '污染'
    expect(r8d1383Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1383Of(bad)).toBeNull()
      expect(r8d1383Line(bad)).toBe('')
      expect(r8d1383Level(bad)).toBe(0)
      expect(isR8D1383(bad)).toBe(false)
    }
  })

  it('r8d1383Ids 与表键一致', () => {
    expect(r8d1383Ids()).toEqual(Object.keys(R8D1383))
  })

  it('r8d1383Level / isR8D1383 一致', () => {
    for (const key of Object.keys(R8D1383)) expect(r8d1383Level(key)).toBe(r8d1383Of(key)!.level)
    const hit = Object.keys(R8D1383).find((k) => r8d1383Level(k) >= 3)!
    expect(isR8D1383(hit)).toBe(true)
    expect(isR8D1383('nope')).toBe(false)
  })

  it('r8d1383Line 含文字', () => {
    const key = Object.keys(R8D1383)[0]
    expect(r8d1383Line(key)).toContain(r8d1383Of(key)!.text)
  })
})
