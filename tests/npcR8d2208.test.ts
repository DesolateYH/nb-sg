import { describe, it, expect } from 'vitest'
import { R8D2208, r8d2208Of, r8d2208Line, r8d2208Level, isR8D2208, r8d2208Ids } from '../shared/social/npcR8d2208'

describe('NPC 沉稳态', () => {
  it('每人都有沉稳态记录', () => {
    for (const key of Object.keys(R8D2208)) {
      const v = r8d2208Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2208Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2208)[0]
    const v = r8d2208Of(key)!
    v.text = '污染'
    expect(r8d2208Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2208Of(bad)).toBeNull()
      expect(r8d2208Line(bad)).toBe('')
      expect(r8d2208Level(bad)).toBe(0)
      expect(isR8D2208(bad)).toBe(false)
    }
  })

  it('r8d2208Ids 与表键一致', () => {
    expect(r8d2208Ids()).toEqual(Object.keys(R8D2208))
  })

  it('r8d2208Level / isR8D2208 一致', () => {
    for (const key of Object.keys(R8D2208)) expect(r8d2208Level(key)).toBe(r8d2208Of(key)!.level)
    const hit = Object.keys(R8D2208).find((k) => r8d2208Level(k) >= 3)!
    expect(isR8D2208(hit)).toBe(true)
    expect(isR8D2208('nope')).toBe(false)
  })

  it('r8d2208Line 含文字', () => {
    const key = Object.keys(R8D2208)[0]
    expect(r8d2208Line(key)).toContain(r8d2208Of(key)!.text)
  })
})
