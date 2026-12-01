import { describe, it, expect } from 'vitest'
import { R8D2536, r8d2536Of, r8d2536Line, r8d2536Level, isR8D2536, r8d2536Ids } from '../shared/social/npcR8d2536'

describe('NPC 大度锐', () => {
  it('每人都有大度锐记录', () => {
    for (const key of Object.keys(R8D2536)) {
      const v = r8d2536Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2536Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2536)[0]
    const v = r8d2536Of(key)!
    v.text = '污染'
    expect(r8d2536Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2536Of(bad)).toBeNull()
      expect(r8d2536Line(bad)).toBe('')
      expect(r8d2536Level(bad)).toBe(0)
      expect(isR8D2536(bad)).toBe(false)
    }
  })

  it('r8d2536Ids 与表键一致', () => {
    expect(r8d2536Ids()).toEqual(Object.keys(R8D2536))
  })

  it('r8d2536Level / isR8D2536 一致', () => {
    for (const key of Object.keys(R8D2536)) expect(r8d2536Level(key)).toBe(r8d2536Of(key)!.level)
    const hit = Object.keys(R8D2536).find((k) => r8d2536Level(k) >= 1)!
    expect(isR8D2536(hit)).toBe(true)
    expect(isR8D2536('nope')).toBe(false)
  })

  it('r8d2536Line 含文字', () => {
    const key = Object.keys(R8D2536)[0]
    expect(r8d2536Line(key)).toContain(r8d2536Of(key)!.text)
  })
})
