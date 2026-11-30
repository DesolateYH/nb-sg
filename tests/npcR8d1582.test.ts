import { describe, it, expect } from 'vitest'
import { R8D1582, r8d1582Of, r8d1582Line, r8d1582Level, isR8D1582, r8d1582Ids } from '../shared/social/npcR8d1582'

describe('NPC 周到见', () => {
  it('每人都有周到见记录', () => {
    for (const key of Object.keys(R8D1582)) {
      const v = r8d1582Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1582Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1582)[0]
    const v = r8d1582Of(key)!
    v.text = '污染'
    expect(r8d1582Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1582Of(bad)).toBeNull()
      expect(r8d1582Line(bad)).toBe('')
      expect(r8d1582Level(bad)).toBe(0)
      expect(isR8D1582(bad)).toBe(false)
    }
  })

  it('r8d1582Ids 与表键一致', () => {
    expect(r8d1582Ids()).toEqual(Object.keys(R8D1582))
  })

  it('r8d1582Level / isR8D1582 一致', () => {
    for (const key of Object.keys(R8D1582)) expect(r8d1582Level(key)).toBe(r8d1582Of(key)!.level)
    const hit = Object.keys(R8D1582).find((k) => r8d1582Level(k) >= 2)!
    expect(isR8D1582(hit)).toBe(true)
    expect(isR8D1582('nope')).toBe(false)
  })

  it('r8d1582Line 含文字', () => {
    const key = Object.keys(R8D1582)[0]
    expect(r8d1582Line(key)).toContain(r8d1582Of(key)!.text)
  })
})
