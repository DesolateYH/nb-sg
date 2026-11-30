import { describe, it, expect } from 'vitest'
import { R8D1467, r8d1467Of, r8d1467Line, r8d1467Level, isR8D1467, r8d1467Ids } from '../shared/social/npcR8d1467'

describe('NPC 自立思', () => {
  it('每人都有自立思记录', () => {
    for (const key of Object.keys(R8D1467)) {
      const v = r8d1467Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1467Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1467)[0]
    const v = r8d1467Of(key)!
    v.text = '污染'
    expect(r8d1467Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1467Of(bad)).toBeNull()
      expect(r8d1467Line(bad)).toBe('')
      expect(r8d1467Level(bad)).toBe(0)
      expect(isR8D1467(bad)).toBe(false)
    }
  })

  it('r8d1467Ids 与表键一致', () => {
    expect(r8d1467Ids()).toEqual(Object.keys(R8D1467))
  })

  it('r8d1467Level / isR8D1467 一致', () => {
    for (const key of Object.keys(R8D1467)) expect(r8d1467Level(key)).toBe(r8d1467Of(key)!.level)
    const hit = Object.keys(R8D1467).find((k) => r8d1467Level(k) >= 2)!
    expect(isR8D1467(hit)).toBe(true)
    expect(isR8D1467('nope')).toBe(false)
  })

  it('r8d1467Line 含文字', () => {
    const key = Object.keys(R8D1467)[0]
    expect(r8d1467Line(key)).toContain(r8d1467Of(key)!.text)
  })
})
