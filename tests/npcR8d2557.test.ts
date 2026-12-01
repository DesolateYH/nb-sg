import { describe, it, expect } from 'vitest'
import { R8D2557, r8d2557Of, r8d2557Line, r8d2557Level, isR8D2557, r8d2557Ids } from '../shared/social/npcR8d2557'

describe('NPC 慈悲锐', () => {
  it('每人都有慈悲锐记录', () => {
    for (const key of Object.keys(R8D2557)) {
      const v = r8d2557Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2557Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2557)[0]
    const v = r8d2557Of(key)!
    v.text = '污染'
    expect(r8d2557Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2557Of(bad)).toBeNull()
      expect(r8d2557Line(bad)).toBe('')
      expect(r8d2557Level(bad)).toBe(0)
      expect(isR8D2557(bad)).toBe(false)
    }
  })

  it('r8d2557Ids 与表键一致', () => {
    expect(r8d2557Ids()).toEqual(Object.keys(R8D2557))
  })

  it('r8d2557Level / isR8D2557 一致', () => {
    for (const key of Object.keys(R8D2557)) expect(r8d2557Level(key)).toBe(r8d2557Of(key)!.level)
    const hit = Object.keys(R8D2557).find((k) => r8d2557Level(k) >= 2)!
    expect(isR8D2557(hit)).toBe(true)
    expect(isR8D2557('nope')).toBe(false)
  })

  it('r8d2557Line 含文字', () => {
    const key = Object.keys(R8D2557)[0]
    expect(r8d2557Line(key)).toContain(r8d2557Of(key)!.text)
  })
})
