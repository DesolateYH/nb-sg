import { describe, it, expect } from 'vitest'
import { R8D0762, r8d0762Of, r8d0762Line, r8d0762Level, isR8D0762, r8d0762Ids } from '../shared/social/npcR8d0762'

describe('NPC 诙谐骨', () => {
  it('每人都有诙谐骨记录', () => {
    for (const key of Object.keys(R8D0762)) {
      const v = r8d0762Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0762Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0762)[0]
    const v = r8d0762Of(key)!
    v.text = '污染'
    expect(r8d0762Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0762Of(bad)).toBeNull()
      expect(r8d0762Line(bad)).toBe('')
      expect(r8d0762Level(bad)).toBe(0)
      expect(isR8D0762(bad)).toBe(false)
    }
  })

  it('r8d0762Ids 与表键一致', () => {
    expect(r8d0762Ids()).toEqual(Object.keys(R8D0762))
  })

  it('r8d0762Level / isR8D0762 一致', () => {
    for (const key of Object.keys(R8D0762)) expect(r8d0762Level(key)).toBe(r8d0762Of(key)!.level)
    const hit = Object.keys(R8D0762).find((k) => r8d0762Level(k) >= 2)!
    expect(isR8D0762(hit)).toBe(true)
    expect(isR8D0762('nope')).toBe(false)
  })

  it('r8d0762Line 含文字', () => {
    const key = Object.keys(R8D0762)[0]
    expect(r8d0762Line(key)).toContain(r8d0762Of(key)!.text)
  })
})
