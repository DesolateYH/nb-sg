import { describe, it, expect } from 'vitest'
import { R8D0582, r8d0582Of, r8d0582Line, r8d0582Level, isR8D0582, r8d0582Ids } from '../shared/social/npcR8d0582'

describe('NPC 周到神', () => {
  it('每人都有周到神记录', () => {
    for (const key of Object.keys(R8D0582)) {
      const v = r8d0582Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0582Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0582)[0]
    const v = r8d0582Of(key)!
    v.text = '污染'
    expect(r8d0582Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0582Of(bad)).toBeNull()
      expect(r8d0582Line(bad)).toBe('')
      expect(r8d0582Level(bad)).toBe(0)
      expect(isR8D0582(bad)).toBe(false)
    }
  })

  it('r8d0582Ids 与表键一致', () => {
    expect(r8d0582Ids()).toEqual(Object.keys(R8D0582))
  })

  it('r8d0582Level / isR8D0582 一致', () => {
    for (const key of Object.keys(R8D0582)) expect(r8d0582Level(key)).toBe(r8d0582Of(key)!.level)
    const hit = Object.keys(R8D0582).find((k) => r8d0582Level(k) >= 2)!
    expect(isR8D0582(hit)).toBe(true)
    expect(isR8D0582('nope')).toBe(false)
  })

  it('r8d0582Line 含文字', () => {
    const key = Object.keys(R8D0582)[0]
    expect(r8d0582Line(key)).toContain(r8d0582Of(key)!.text)
  })
})
