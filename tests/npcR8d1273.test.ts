import { describe, it, expect } from 'vitest'
import { R8D1273, r8d1273Of, r8d1273Line, r8d1273Level, isR8D1273, r8d1273Ids } from '../shared/social/npcR8d1273'

describe('NPC 豪迈意', () => {
  it('每人都有豪迈意记录', () => {
    for (const key of Object.keys(R8D1273)) {
      const v = r8d1273Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1273Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1273)[0]
    const v = r8d1273Of(key)!
    v.text = '污染'
    expect(r8d1273Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1273Of(bad)).toBeNull()
      expect(r8d1273Line(bad)).toBe('')
      expect(r8d1273Level(bad)).toBe(0)
      expect(isR8D1273(bad)).toBe(false)
    }
  })

  it('r8d1273Ids 与表键一致', () => {
    expect(r8d1273Ids()).toEqual(Object.keys(R8D1273))
  })

  it('r8d1273Level / isR8D1273 一致', () => {
    for (const key of Object.keys(R8D1273)) expect(r8d1273Level(key)).toBe(r8d1273Of(key)!.level)
    const hit = Object.keys(R8D1273).find((k) => r8d1273Level(k) >= 3)!
    expect(isR8D1273(hit)).toBe(true)
    expect(isR8D1273('nope')).toBe(false)
  })

  it('r8d1273Line 含文字', () => {
    const key = Object.keys(R8D1273)[0]
    expect(r8d1273Line(key)).toContain(r8d1273Of(key)!.text)
  })
})
