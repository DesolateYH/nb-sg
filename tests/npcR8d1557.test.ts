import { describe, it, expect } from 'vitest'
import { R8D1557, r8d1557Of, r8d1557Line, r8d1557Level, isR8D1557, r8d1557Ids } from '../shared/social/npcR8d1557'

describe('NPC 慈悲见', () => {
  it('每人都有慈悲见记录', () => {
    for (const key of Object.keys(R8D1557)) {
      const v = r8d1557Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1557Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1557)[0]
    const v = r8d1557Of(key)!
    v.text = '污染'
    expect(r8d1557Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1557Of(bad)).toBeNull()
      expect(r8d1557Line(bad)).toBe('')
      expect(r8d1557Level(bad)).toBe(0)
      expect(isR8D1557(bad)).toBe(false)
    }
  })

  it('r8d1557Ids 与表键一致', () => {
    expect(r8d1557Ids()).toEqual(Object.keys(R8D1557))
  })

  it('r8d1557Level / isR8D1557 一致', () => {
    for (const key of Object.keys(R8D1557)) expect(r8d1557Level(key)).toBe(r8d1557Of(key)!.level)
    const hit = Object.keys(R8D1557).find((k) => r8d1557Level(k) >= 2)!
    expect(isR8D1557(hit)).toBe(true)
    expect(isR8D1557('nope')).toBe(false)
  })

  it('r8d1557Line 含文字', () => {
    const key = Object.keys(R8D1557)[0]
    expect(r8d1557Line(key)).toContain(r8d1557Of(key)!.text)
  })
})
