import { describe, it, expect } from 'vitest'
import { R8D1570, r8d1570Of, r8d1570Line, r8d1570Level, isR8D1570, r8d1570Ids } from '../shared/social/npcR8d1570'

describe('NPC 无畏见', () => {
  it('每人都有无畏见记录', () => {
    for (const key of Object.keys(R8D1570)) {
      const v = r8d1570Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1570Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1570)[0]
    const v = r8d1570Of(key)!
    v.text = '污染'
    expect(r8d1570Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1570Of(bad)).toBeNull()
      expect(r8d1570Line(bad)).toBe('')
      expect(r8d1570Level(bad)).toBe(0)
      expect(isR8D1570(bad)).toBe(false)
    }
  })

  it('r8d1570Ids 与表键一致', () => {
    expect(r8d1570Ids()).toEqual(Object.keys(R8D1570))
  })

  it('r8d1570Level / isR8D1570 一致', () => {
    for (const key of Object.keys(R8D1570)) expect(r8d1570Level(key)).toBe(r8d1570Of(key)!.level)
    const hit = Object.keys(R8D1570).find((k) => r8d1570Level(k) >= 5)!
    expect(isR8D1570(hit)).toBe(true)
    expect(isR8D1570('nope')).toBe(false)
  })

  it('r8d1570Line 含文字', () => {
    const key = Object.keys(R8D1570)[0]
    expect(r8d1570Line(key)).toContain(r8d1570Of(key)!.text)
  })
})
