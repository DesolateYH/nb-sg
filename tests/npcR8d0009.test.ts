import { describe, it, expect } from 'vitest'
import { R8D0009, r8d0009Of, r8d0009Line, r8d0009Level, isR8D0009, r8d0009Ids } from '../shared/social/npcR8d0009'

describe('NPC 沉着度', () => {
  it('每人都有沉着度记录', () => {
    for (const key of Object.keys(R8D0009)) {
      const v = r8d0009Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0009Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0009)[0]
    const v = r8d0009Of(key)!
    v.text = '污染'
    expect(r8d0009Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0009Of(bad)).toBeNull()
      expect(r8d0009Line(bad)).toBe('')
      expect(r8d0009Level(bad)).toBe(0)
      expect(isR8D0009(bad)).toBe(false)
    }
  })

  it('r8d0009Ids 与表键一致', () => {
    expect(r8d0009Ids()).toEqual(Object.keys(R8D0009))
  })

  it('r8d0009Level / isR8D0009 一致', () => {
    for (const key of Object.keys(R8D0009)) expect(r8d0009Level(key)).toBe(r8d0009Of(key)!.level)
    const hit = Object.keys(R8D0009).find((k) => r8d0009Level(k) >= 4)!
    expect(isR8D0009(hit)).toBe(true)
    expect(isR8D0009('nope')).toBe(false)
  })

  it('r8d0009Line 含文字', () => {
    const key = Object.keys(R8D0009)[0]
    expect(r8d0009Line(key)).toContain(r8d0009Of(key)!.text)
  })
})
