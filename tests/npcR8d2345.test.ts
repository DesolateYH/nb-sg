import { describe, it, expect } from 'vitest'
import { R8D2345, r8d2345Of, r8d2345Line, r8d2345Level, isR8D2345, r8d2345Ids } from '../shared/social/npcR8d2345'

describe('NPC 警觉魂', () => {
  it('每人都有警觉魂记录', () => {
    for (const key of Object.keys(R8D2345)) {
      const v = r8d2345Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2345Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2345)[0]
    const v = r8d2345Of(key)!
    v.text = '污染'
    expect(r8d2345Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2345Of(bad)).toBeNull()
      expect(r8d2345Line(bad)).toBe('')
      expect(r8d2345Level(bad)).toBe(0)
      expect(isR8D2345(bad)).toBe(false)
    }
  })

  it('r8d2345Ids 与表键一致', () => {
    expect(r8d2345Ids()).toEqual(Object.keys(R8D2345))
  })

  it('r8d2345Level / isR8D2345 一致', () => {
    for (const key of Object.keys(R8D2345)) expect(r8d2345Level(key)).toBe(r8d2345Of(key)!.level)
    const hit = Object.keys(R8D2345).find((k) => r8d2345Level(k) >= 5)!
    expect(isR8D2345(hit)).toBe(true)
    expect(isR8D2345('nope')).toBe(false)
  })

  it('r8d2345Line 含文字', () => {
    const key = Object.keys(R8D2345)[0]
    expect(r8d2345Line(key)).toContain(r8d2345Of(key)!.text)
  })
})
