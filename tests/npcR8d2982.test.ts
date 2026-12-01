import { describe, it, expect } from 'vitest'
import { R8D2982, r8d2982Of, r8d2982Line, r8d2982Level, isR8D2982, r8d2982Ids } from '../shared/social/npcR8d2982'

describe('NPC 周到穆', () => {
  it('每人都有周到穆记录', () => {
    for (const key of Object.keys(R8D2982)) {
      const v = r8d2982Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2982Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2982)[0]
    const v = r8d2982Of(key)!
    v.text = '污染'
    expect(r8d2982Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2982Of(bad)).toBeNull()
      expect(r8d2982Line(bad)).toBe('')
      expect(r8d2982Level(bad)).toBe(0)
      expect(isR8D2982(bad)).toBe(false)
    }
  })

  it('r8d2982Ids 与表键一致', () => {
    expect(r8d2982Ids()).toEqual(Object.keys(R8D2982))
  })

  it('r8d2982Level / isR8D2982 一致', () => {
    for (const key of Object.keys(R8D2982)) expect(r8d2982Level(key)).toBe(r8d2982Of(key)!.level)
    const hit = Object.keys(R8D2982).find((k) => r8d2982Level(k) >= 2)!
    expect(isR8D2982(hit)).toBe(true)
    expect(isR8D2982('nope')).toBe(false)
  })

  it('r8d2982Line 含文字', () => {
    const key = Object.keys(R8D2982)[0]
    expect(r8d2982Line(key)).toContain(r8d2982Of(key)!.text)
  })
})
