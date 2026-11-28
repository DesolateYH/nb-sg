import { describe, it, expect } from 'vitest'
import { R8D0557, r8d0557Of, r8d0557Line, r8d0557Level, isR8D0557, r8d0557Ids } from '../shared/social/npcR8d0557'

describe('NPC 慈悲神', () => {
  it('每人都有慈悲神记录', () => {
    for (const key of Object.keys(R8D0557)) {
      const v = r8d0557Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0557Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0557)[0]
    const v = r8d0557Of(key)!
    v.text = '污染'
    expect(r8d0557Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0557Of(bad)).toBeNull()
      expect(r8d0557Line(bad)).toBe('')
      expect(r8d0557Level(bad)).toBe(0)
      expect(isR8D0557(bad)).toBe(false)
    }
  })

  it('r8d0557Ids 与表键一致', () => {
    expect(r8d0557Ids()).toEqual(Object.keys(R8D0557))
  })

  it('r8d0557Level / isR8D0557 一致', () => {
    for (const key of Object.keys(R8D0557)) expect(r8d0557Level(key)).toBe(r8d0557Of(key)!.level)
    const hit = Object.keys(R8D0557).find((k) => r8d0557Level(k) >= 2)!
    expect(isR8D0557(hit)).toBe(true)
    expect(isR8D0557('nope')).toBe(false)
  })

  it('r8d0557Line 含文字', () => {
    const key = Object.keys(R8D0557)[0]
    expect(r8d0557Line(key)).toContain(r8d0557Of(key)!.text)
  })
})
