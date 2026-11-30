import { describe, it, expect } from 'vitest'
import { R8D1762, r8d1762Of, r8d1762Line, r8d1762Level, isR8D1762, r8d1762Ids } from '../shared/social/npcR8d1762'

describe('NPC 诙谐品', () => {
  it('每人都有诙谐品记录', () => {
    for (const key of Object.keys(R8D1762)) {
      const v = r8d1762Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1762Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1762)[0]
    const v = r8d1762Of(key)!
    v.text = '污染'
    expect(r8d1762Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1762Of(bad)).toBeNull()
      expect(r8d1762Line(bad)).toBe('')
      expect(r8d1762Level(bad)).toBe(0)
      expect(isR8D1762(bad)).toBe(false)
    }
  })

  it('r8d1762Ids 与表键一致', () => {
    expect(r8d1762Ids()).toEqual(Object.keys(R8D1762))
  })

  it('r8d1762Level / isR8D1762 一致', () => {
    for (const key of Object.keys(R8D1762)) expect(r8d1762Level(key)).toBe(r8d1762Of(key)!.level)
    const hit = Object.keys(R8D1762).find((k) => r8d1762Level(k) >= 2)!
    expect(isR8D1762(hit)).toBe(true)
    expect(isR8D1762('nope')).toBe(false)
  })

  it('r8d1762Line 含文字', () => {
    const key = Object.keys(R8D1762)[0]
    expect(r8d1762Line(key)).toContain(r8d1762Of(key)!.text)
  })
})
