import { describe, it, expect } from 'vitest'
import { R8D0570, r8d0570Of, r8d0570Line, r8d0570Level, isR8D0570, r8d0570Ids } from '../shared/social/npcR8d0570'

describe('NPC 无畏神', () => {
  it('每人都有无畏神记录', () => {
    for (const key of Object.keys(R8D0570)) {
      const v = r8d0570Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0570Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0570)[0]
    const v = r8d0570Of(key)!
    v.text = '污染'
    expect(r8d0570Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0570Of(bad)).toBeNull()
      expect(r8d0570Line(bad)).toBe('')
      expect(r8d0570Level(bad)).toBe(0)
      expect(isR8D0570(bad)).toBe(false)
    }
  })

  it('r8d0570Ids 与表键一致', () => {
    expect(r8d0570Ids()).toEqual(Object.keys(R8D0570))
  })

  it('r8d0570Level / isR8D0570 一致', () => {
    for (const key of Object.keys(R8D0570)) expect(r8d0570Level(key)).toBe(r8d0570Of(key)!.level)
    const hit = Object.keys(R8D0570).find((k) => r8d0570Level(k) >= 5)!
    expect(isR8D0570(hit)).toBe(true)
    expect(isR8D0570('nope')).toBe(false)
  })

  it('r8d0570Line 含文字', () => {
    const key = Object.keys(R8D0570)[0]
    expect(r8d0570Line(key)).toContain(r8d0570Of(key)!.text)
  })
})
