import { describe, it, expect } from 'vitest'
import { R8D0536, r8d0536Of, r8d0536Line, r8d0536Level, isR8D0536, r8d0536Ids } from '../shared/social/npcR8d0536'

describe('NPC 大度神', () => {
  it('每人都有大度神记录', () => {
    for (const key of Object.keys(R8D0536)) {
      const v = r8d0536Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0536Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0536)[0]
    const v = r8d0536Of(key)!
    v.text = '污染'
    expect(r8d0536Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0536Of(bad)).toBeNull()
      expect(r8d0536Line(bad)).toBe('')
      expect(r8d0536Level(bad)).toBe(0)
      expect(isR8D0536(bad)).toBe(false)
    }
  })

  it('r8d0536Ids 与表键一致', () => {
    expect(r8d0536Ids()).toEqual(Object.keys(R8D0536))
  })

  it('r8d0536Level / isR8D0536 一致', () => {
    for (const key of Object.keys(R8D0536)) expect(r8d0536Level(key)).toBe(r8d0536Of(key)!.level)
    const hit = Object.keys(R8D0536).find((k) => r8d0536Level(k) >= 1)!
    expect(isR8D0536(hit)).toBe(true)
    expect(isR8D0536('nope')).toBe(false)
  })

  it('r8d0536Line 含文字', () => {
    const key = Object.keys(R8D0536)[0]
    expect(r8d0536Line(key)).toContain(r8d0536Of(key)!.text)
  })
})
