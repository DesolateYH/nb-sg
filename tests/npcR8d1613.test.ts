import { describe, it, expect } from 'vitest'
import { R8D1613, r8d1613Of, r8d1613Line, r8d1613Level, isR8D1613, r8d1613Ids } from '../shared/social/npcR8d1613'

describe('NPC 果断识', () => {
  it('每人都有果断识记录', () => {
    for (const key of Object.keys(R8D1613)) {
      const v = r8d1613Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1613Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1613)[0]
    const v = r8d1613Of(key)!
    v.text = '污染'
    expect(r8d1613Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1613Of(bad)).toBeNull()
      expect(r8d1613Line(bad)).toBe('')
      expect(r8d1613Level(bad)).toBe(0)
      expect(isR8D1613(bad)).toBe(false)
    }
  })

  it('r8d1613Ids 与表键一致', () => {
    expect(r8d1613Ids()).toEqual(Object.keys(R8D1613))
  })

  it('r8d1613Level / isR8D1613 一致', () => {
    for (const key of Object.keys(R8D1613)) expect(r8d1613Level(key)).toBe(r8d1613Of(key)!.level)
    const hit = Object.keys(R8D1613).find((k) => r8d1613Level(k) >= 3)!
    expect(isR8D1613(hit)).toBe(true)
    expect(isR8D1613('nope')).toBe(false)
  })

  it('r8d1613Line 含文字', () => {
    const key = Object.keys(R8D1613)[0]
    expect(r8d1613Line(key)).toContain(r8d1613Of(key)!.text)
  })
})
