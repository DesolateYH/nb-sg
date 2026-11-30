import { describe, it, expect } from 'vitest'
import { R8D1577, r8d1577Of, r8d1577Line, r8d1577Level, isR8D1577, r8d1577Ids } from '../shared/social/npcR8d1577'

describe('NPC 坦率见', () => {
  it('每人都有坦率见记录', () => {
    for (const key of Object.keys(R8D1577)) {
      const v = r8d1577Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1577Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1577)[0]
    const v = r8d1577Of(key)!
    v.text = '污染'
    expect(r8d1577Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1577Of(bad)).toBeNull()
      expect(r8d1577Line(bad)).toBe('')
      expect(r8d1577Level(bad)).toBe(0)
      expect(isR8D1577(bad)).toBe(false)
    }
  })

  it('r8d1577Ids 与表键一致', () => {
    expect(r8d1577Ids()).toEqual(Object.keys(R8D1577))
  })

  it('r8d1577Level / isR8D1577 一致', () => {
    for (const key of Object.keys(R8D1577)) expect(r8d1577Level(key)).toBe(r8d1577Of(key)!.level)
    const hit = Object.keys(R8D1577).find((k) => r8d1577Level(k) >= 2)!
    expect(isR8D1577(hit)).toBe(true)
    expect(isR8D1577('nope')).toBe(false)
  })

  it('r8d1577Line 含文字', () => {
    const key = Object.keys(R8D1577)[0]
    expect(r8d1577Line(key)).toContain(r8d1577Of(key)!.text)
  })
})
