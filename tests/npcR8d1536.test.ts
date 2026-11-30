import { describe, it, expect } from 'vitest'
import { R8D1536, r8d1536Of, r8d1536Line, r8d1536Level, isR8D1536, r8d1536Ids } from '../shared/social/npcR8d1536'

describe('NPC 大度见', () => {
  it('每人都有大度见记录', () => {
    for (const key of Object.keys(R8D1536)) {
      const v = r8d1536Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1536Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1536)[0]
    const v = r8d1536Of(key)!
    v.text = '污染'
    expect(r8d1536Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1536Of(bad)).toBeNull()
      expect(r8d1536Line(bad)).toBe('')
      expect(r8d1536Level(bad)).toBe(0)
      expect(isR8D1536(bad)).toBe(false)
    }
  })

  it('r8d1536Ids 与表键一致', () => {
    expect(r8d1536Ids()).toEqual(Object.keys(R8D1536))
  })

  it('r8d1536Level / isR8D1536 一致', () => {
    for (const key of Object.keys(R8D1536)) expect(r8d1536Level(key)).toBe(r8d1536Of(key)!.level)
    const hit = Object.keys(R8D1536).find((k) => r8d1536Level(k) >= 1)!
    expect(isR8D1536(hit)).toBe(true)
    expect(isR8D1536('nope')).toBe(false)
  })

  it('r8d1536Line 含文字', () => {
    const key = Object.keys(R8D1536)[0]
    expect(r8d1536Line(key)).toContain(r8d1536Of(key)!.text)
  })
})
