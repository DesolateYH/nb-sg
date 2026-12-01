import { describe, it, expect } from 'vitest'
import { R8D2467, r8d2467Of, r8d2467Line, r8d2467Level, isR8D2467, r8d2467Ids } from '../shared/social/npcR8d2467'

describe('NPC 自立魄', () => {
  it('每人都有自立魄记录', () => {
    for (const key of Object.keys(R8D2467)) {
      const v = r8d2467Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2467Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2467)[0]
    const v = r8d2467Of(key)!
    v.text = '污染'
    expect(r8d2467Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2467Of(bad)).toBeNull()
      expect(r8d2467Line(bad)).toBe('')
      expect(r8d2467Level(bad)).toBe(0)
      expect(isR8D2467(bad)).toBe(false)
    }
  })

  it('r8d2467Ids 与表键一致', () => {
    expect(r8d2467Ids()).toEqual(Object.keys(R8D2467))
  })

  it('r8d2467Level / isR8D2467 一致', () => {
    for (const key of Object.keys(R8D2467)) expect(r8d2467Level(key)).toBe(r8d2467Of(key)!.level)
    const hit = Object.keys(R8D2467).find((k) => r8d2467Level(k) >= 2)!
    expect(isR8D2467(hit)).toBe(true)
    expect(isR8D2467('nope')).toBe(false)
  })

  it('r8d2467Line 含文字', () => {
    const key = Object.keys(R8D2467)[0]
    expect(r8d2467Line(key)).toContain(r8d2467Of(key)!.text)
  })
})
