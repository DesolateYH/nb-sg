import { describe, it, expect } from 'vitest'
import { R8D1906, r8d1906Of, r8d1906Line, r8d1906Level, isR8D1906, r8d1906Ids } from '../shared/social/npcR8d1906'

describe('NPC 果敢怀', () => {
  it('每人都有果敢怀记录', () => {
    for (const key of Object.keys(R8D1906)) {
      const v = r8d1906Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1906Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1906)[0]
    const v = r8d1906Of(key)!
    v.text = '污染'
    expect(r8d1906Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1906Of(bad)).toBeNull()
      expect(r8d1906Line(bad)).toBe('')
      expect(r8d1906Level(bad)).toBe(0)
      expect(isR8D1906(bad)).toBe(false)
    }
  })

  it('r8d1906Ids 与表键一致', () => {
    expect(r8d1906Ids()).toEqual(Object.keys(R8D1906))
  })

  it('r8d1906Level / isR8D1906 一致', () => {
    for (const key of Object.keys(R8D1906)) expect(r8d1906Level(key)).toBe(r8d1906Of(key)!.level)
    const hit = Object.keys(R8D1906).find((k) => r8d1906Level(k) >= 1)!
    expect(isR8D1906(hit)).toBe(true)
    expect(isR8D1906('nope')).toBe(false)
  })

  it('r8d1906Line 含文字', () => {
    const key = Object.keys(R8D1906)[0]
    expect(r8d1906Line(key)).toContain(r8d1906Of(key)!.text)
  })
})
