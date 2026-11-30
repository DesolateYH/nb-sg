import { describe, it, expect } from 'vitest'
import { R8D1009, r8d1009Of, r8d1009Line, r8d1009Level, isR8D1009, r8d1009Ids } from '../shared/social/npcR8d1009'

describe('NPC 沉着志', () => {
  it('每人都有沉着志记录', () => {
    for (const key of Object.keys(R8D1009)) {
      const v = r8d1009Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1009Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1009)[0]
    const v = r8d1009Of(key)!
    v.text = '污染'
    expect(r8d1009Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1009Of(bad)).toBeNull()
      expect(r8d1009Line(bad)).toBe('')
      expect(r8d1009Level(bad)).toBe(0)
      expect(isR8D1009(bad)).toBe(false)
    }
  })

  it('r8d1009Ids 与表键一致', () => {
    expect(r8d1009Ids()).toEqual(Object.keys(R8D1009))
  })

  it('r8d1009Level / isR8D1009 一致', () => {
    for (const key of Object.keys(R8D1009)) expect(r8d1009Level(key)).toBe(r8d1009Of(key)!.level)
    const hit = Object.keys(R8D1009).find((k) => r8d1009Level(k) >= 4)!
    expect(isR8D1009(hit)).toBe(true)
    expect(isR8D1009('nope')).toBe(false)
  })

  it('r8d1009Line 含文字', () => {
    const key = Object.keys(R8D1009)[0]
    expect(r8d1009Line(key)).toContain(r8d1009Of(key)!.text)
  })
})
