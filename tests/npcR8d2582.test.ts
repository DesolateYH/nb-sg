import { describe, it, expect } from 'vitest'
import { R8D2582, r8d2582Of, r8d2582Line, r8d2582Level, isR8D2582, r8d2582Ids } from '../shared/social/npcR8d2582'

describe('NPC 周到锐', () => {
  it('每人都有周到锐记录', () => {
    for (const key of Object.keys(R8D2582)) {
      const v = r8d2582Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2582Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2582)[0]
    const v = r8d2582Of(key)!
    v.text = '污染'
    expect(r8d2582Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2582Of(bad)).toBeNull()
      expect(r8d2582Line(bad)).toBe('')
      expect(r8d2582Level(bad)).toBe(0)
      expect(isR8D2582(bad)).toBe(false)
    }
  })

  it('r8d2582Ids 与表键一致', () => {
    expect(r8d2582Ids()).toEqual(Object.keys(R8D2582))
  })

  it('r8d2582Level / isR8D2582 一致', () => {
    for (const key of Object.keys(R8D2582)) expect(r8d2582Level(key)).toBe(r8d2582Of(key)!.level)
    const hit = Object.keys(R8D2582).find((k) => r8d2582Level(k) >= 2)!
    expect(isR8D2582(hit)).toBe(true)
    expect(isR8D2582('nope')).toBe(false)
  })

  it('r8d2582Line 含文字', () => {
    const key = Object.keys(R8D2582)[0]
    expect(r8d2582Line(key)).toContain(r8d2582Of(key)!.text)
  })
})
