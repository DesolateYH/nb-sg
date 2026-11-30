import { describe, it, expect } from 'vitest'
import { R8D2009, r8d2009Of, r8d2009Line, r8d2009Level, isR8D2009, r8d2009Ids } from '../shared/social/npcR8d2009'

describe('NPC 沉着风', () => {
  it('每人都有沉着风记录', () => {
    for (const key of Object.keys(R8D2009)) {
      const v = r8d2009Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2009Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2009)[0]
    const v = r8d2009Of(key)!
    v.text = '污染'
    expect(r8d2009Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2009Of(bad)).toBeNull()
      expect(r8d2009Line(bad)).toBe('')
      expect(r8d2009Level(bad)).toBe(0)
      expect(isR8D2009(bad)).toBe(false)
    }
  })

  it('r8d2009Ids 与表键一致', () => {
    expect(r8d2009Ids()).toEqual(Object.keys(R8D2009))
  })

  it('r8d2009Level / isR8D2009 一致', () => {
    for (const key of Object.keys(R8D2009)) expect(r8d2009Level(key)).toBe(r8d2009Of(key)!.level)
    const hit = Object.keys(R8D2009).find((k) => r8d2009Level(k) >= 4)!
    expect(isR8D2009(hit)).toBe(true)
    expect(isR8D2009('nope')).toBe(false)
  })

  it('r8d2009Line 含文字', () => {
    const key = Object.keys(R8D2009)[0]
    expect(r8d2009Line(key)).toContain(r8d2009Of(key)!.text)
  })
})
