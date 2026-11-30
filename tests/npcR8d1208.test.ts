import { describe, it, expect } from 'vitest'
import { R8D1208, r8d1208Of, r8d1208Line, r8d1208Level, isR8D1208, r8d1208Ids } from '../shared/social/npcR8d1208'

describe('NPC 沉稳意', () => {
  it('每人都有沉稳意记录', () => {
    for (const key of Object.keys(R8D1208)) {
      const v = r8d1208Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1208Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1208)[0]
    const v = r8d1208Of(key)!
    v.text = '污染'
    expect(r8d1208Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1208Of(bad)).toBeNull()
      expect(r8d1208Line(bad)).toBe('')
      expect(r8d1208Level(bad)).toBe(0)
      expect(isR8D1208(bad)).toBe(false)
    }
  })

  it('r8d1208Ids 与表键一致', () => {
    expect(r8d1208Ids()).toEqual(Object.keys(R8D1208))
  })

  it('r8d1208Level / isR8D1208 一致', () => {
    for (const key of Object.keys(R8D1208)) expect(r8d1208Level(key)).toBe(r8d1208Of(key)!.level)
    const hit = Object.keys(R8D1208).find((k) => r8d1208Level(k) >= 3)!
    expect(isR8D1208(hit)).toBe(true)
    expect(isR8D1208('nope')).toBe(false)
  })

  it('r8d1208Line 含文字', () => {
    const key = Object.keys(R8D1208)[0]
    expect(r8d1208Line(key)).toContain(r8d1208Of(key)!.text)
  })
})
