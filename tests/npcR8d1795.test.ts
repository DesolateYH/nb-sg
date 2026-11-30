import { describe, it, expect } from 'vitest'
import { R8D1795, r8d1795Of, r8d1795Line, r8d1795Level, isR8D1795, r8d1795Ids } from '../shared/social/npcR8d1795'

describe('NPC 大方品', () => {
  it('每人都有大方品记录', () => {
    for (const key of Object.keys(R8D1795)) {
      const v = r8d1795Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1795Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1795)[0]
    const v = r8d1795Of(key)!
    v.text = '污染'
    expect(r8d1795Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1795Of(bad)).toBeNull()
      expect(r8d1795Line(bad)).toBe('')
      expect(r8d1795Level(bad)).toBe(0)
      expect(isR8D1795(bad)).toBe(false)
    }
  })

  it('r8d1795Ids 与表键一致', () => {
    expect(r8d1795Ids()).toEqual(Object.keys(R8D1795))
  })

  it('r8d1795Level / isR8D1795 一致', () => {
    for (const key of Object.keys(R8D1795)) expect(r8d1795Level(key)).toBe(r8d1795Of(key)!.level)
    const hit = Object.keys(R8D1795).find((k) => r8d1795Level(k) >= 5)!
    expect(isR8D1795(hit)).toBe(true)
    expect(isR8D1795('nope')).toBe(false)
  })

  it('r8d1795Line 含文字', () => {
    const key = Object.keys(R8D1795)[0]
    expect(r8d1795Line(key)).toContain(r8d1795Of(key)!.text)
  })
})
