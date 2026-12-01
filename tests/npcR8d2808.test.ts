import { describe, it, expect } from 'vitest'
import { R8D2808, r8d2808Of, r8d2808Line, r8d2808Level, isR8D2808, r8d2808Ids } from '../shared/social/npcR8d2808'

describe('NPC 沉稳肃', () => {
  it('每人都有沉稳肃记录', () => {
    for (const key of Object.keys(R8D2808)) {
      const v = r8d2808Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2808Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2808)[0]
    const v = r8d2808Of(key)!
    v.text = '污染'
    expect(r8d2808Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2808Of(bad)).toBeNull()
      expect(r8d2808Line(bad)).toBe('')
      expect(r8d2808Level(bad)).toBe(0)
      expect(isR8D2808(bad)).toBe(false)
    }
  })

  it('r8d2808Ids 与表键一致', () => {
    expect(r8d2808Ids()).toEqual(Object.keys(R8D2808))
  })

  it('r8d2808Level / isR8D2808 一致', () => {
    for (const key of Object.keys(R8D2808)) expect(r8d2808Level(key)).toBe(r8d2808Of(key)!.level)
    const hit = Object.keys(R8D2808).find((k) => r8d2808Level(k) >= 3)!
    expect(isR8D2808(hit)).toBe(true)
    expect(isR8D2808('nope')).toBe(false)
  })

  it('r8d2808Line 含文字', () => {
    const key = Object.keys(R8D2808)[0]
    expect(r8d2808Line(key)).toContain(r8d2808Of(key)!.text)
  })
})
