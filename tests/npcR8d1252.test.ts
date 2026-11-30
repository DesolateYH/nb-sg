import { describe, it, expect } from 'vitest'
import { R8D1252, r8d1252Of, r8d1252Line, r8d1252Level, isR8D1252, r8d1252Ids } from '../shared/social/npcR8d1252'

describe('NPC 耿直意', () => {
  it('每人都有耿直意记录', () => {
    for (const key of Object.keys(R8D1252)) {
      const v = r8d1252Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1252Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1252)[0]
    const v = r8d1252Of(key)!
    v.text = '污染'
    expect(r8d1252Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1252Of(bad)).toBeNull()
      expect(r8d1252Line(bad)).toBe('')
      expect(r8d1252Level(bad)).toBe(0)
      expect(isR8D1252(bad)).toBe(false)
    }
  })

  it('r8d1252Ids 与表键一致', () => {
    expect(r8d1252Ids()).toEqual(Object.keys(R8D1252))
  })

  it('r8d1252Level / isR8D1252 一致', () => {
    for (const key of Object.keys(R8D1252)) expect(r8d1252Level(key)).toBe(r8d1252Of(key)!.level)
    const hit = Object.keys(R8D1252).find((k) => r8d1252Level(k) >= 2)!
    expect(isR8D1252(hit)).toBe(true)
    expect(isR8D1252('nope')).toBe(false)
  })

  it('r8d1252Line 含文字', () => {
    const key = Object.keys(R8D1252)[0]
    expect(r8d1252Line(key)).toContain(r8d1252Of(key)!.text)
  })
})
