import { describe, it, expect } from 'vitest'
import { R8D2252, r8d2252Of, r8d2252Line, r8d2252Level, isR8D2252, r8d2252Ids } from '../shared/social/npcR8d2252'

describe('NPC 耿直态', () => {
  it('每人都有耿直态记录', () => {
    for (const key of Object.keys(R8D2252)) {
      const v = r8d2252Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2252Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2252)[0]
    const v = r8d2252Of(key)!
    v.text = '污染'
    expect(r8d2252Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2252Of(bad)).toBeNull()
      expect(r8d2252Line(bad)).toBe('')
      expect(r8d2252Level(bad)).toBe(0)
      expect(isR8D2252(bad)).toBe(false)
    }
  })

  it('r8d2252Ids 与表键一致', () => {
    expect(r8d2252Ids()).toEqual(Object.keys(R8D2252))
  })

  it('r8d2252Level / isR8D2252 一致', () => {
    for (const key of Object.keys(R8D2252)) expect(r8d2252Level(key)).toBe(r8d2252Of(key)!.level)
    const hit = Object.keys(R8D2252).find((k) => r8d2252Level(k) >= 2)!
    expect(isR8D2252(hit)).toBe(true)
    expect(isR8D2252('nope')).toBe(false)
  })

  it('r8d2252Line 含文字', () => {
    const key = Object.keys(R8D2252)[0]
    expect(r8d2252Line(key)).toContain(r8d2252Of(key)!.text)
  })
})
