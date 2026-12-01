import { describe, it, expect } from 'vitest'
import { R8D2273, r8d2273Of, r8d2273Line, r8d2273Level, isR8D2273, r8d2273Ids } from '../shared/social/npcR8d2273'

describe('NPC 豪迈态', () => {
  it('每人都有豪迈态记录', () => {
    for (const key of Object.keys(R8D2273)) {
      const v = r8d2273Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2273Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2273)[0]
    const v = r8d2273Of(key)!
    v.text = '污染'
    expect(r8d2273Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2273Of(bad)).toBeNull()
      expect(r8d2273Line(bad)).toBe('')
      expect(r8d2273Level(bad)).toBe(0)
      expect(isR8D2273(bad)).toBe(false)
    }
  })

  it('r8d2273Ids 与表键一致', () => {
    expect(r8d2273Ids()).toEqual(Object.keys(R8D2273))
  })

  it('r8d2273Level / isR8D2273 一致', () => {
    for (const key of Object.keys(R8D2273)) expect(r8d2273Level(key)).toBe(r8d2273Of(key)!.level)
    const hit = Object.keys(R8D2273).find((k) => r8d2273Level(k) >= 3)!
    expect(isR8D2273(hit)).toBe(true)
    expect(isR8D2273('nope')).toBe(false)
  })

  it('r8d2273Line 含文字', () => {
    const key = Object.keys(R8D2273)[0]
    expect(r8d2273Line(key)).toContain(r8d2273Of(key)!.text)
  })
})
