import { describe, it, expect } from 'vitest'
import { R8D1064, r8d1064Of, r8d1064Line, r8d1064Level, isR8D1064, r8d1064Ids } from '../shared/social/npcR8d1064'

describe('NPC 滑稽志', () => {
  it('每人都有滑稽志记录', () => {
    for (const key of Object.keys(R8D1064)) {
      const v = r8d1064Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1064Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1064)[0]
    const v = r8d1064Of(key)!
    v.text = '污染'
    expect(r8d1064Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1064Of(bad)).toBeNull()
      expect(r8d1064Line(bad)).toBe('')
      expect(r8d1064Level(bad)).toBe(0)
      expect(isR8D1064(bad)).toBe(false)
    }
  })

  it('r8d1064Ids 与表键一致', () => {
    expect(r8d1064Ids()).toEqual(Object.keys(R8D1064))
  })

  it('r8d1064Level / isR8D1064 一致', () => {
    for (const key of Object.keys(R8D1064)) expect(r8d1064Level(key)).toBe(r8d1064Of(key)!.level)
    const hit = Object.keys(R8D1064).find((k) => r8d1064Level(k) >= 4)!
    expect(isR8D1064(hit)).toBe(true)
    expect(isR8D1064('nope')).toBe(false)
  })

  it('r8d1064Line 含文字', () => {
    const key = Object.keys(R8D1064)[0]
    expect(r8d1064Line(key)).toContain(r8d1064Of(key)!.text)
  })
})
