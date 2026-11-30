import { describe, it, expect } from 'vitest'
import { R8D1737, r8d1737Of, r8d1737Line, r8d1737Level, isR8D1737, r8d1737Ids } from '../shared/social/npcR8d1737'

describe('NPC 宽容品', () => {
  it('每人都有宽容品记录', () => {
    for (const key of Object.keys(R8D1737)) {
      const v = r8d1737Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1737Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1737)[0]
    const v = r8d1737Of(key)!
    v.text = '污染'
    expect(r8d1737Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1737Of(bad)).toBeNull()
      expect(r8d1737Line(bad)).toBe('')
      expect(r8d1737Level(bad)).toBe(0)
      expect(isR8D1737(bad)).toBe(false)
    }
  })

  it('r8d1737Ids 与表键一致', () => {
    expect(r8d1737Ids()).toEqual(Object.keys(R8D1737))
  })

  it('r8d1737Level / isR8D1737 一致', () => {
    for (const key of Object.keys(R8D1737)) expect(r8d1737Level(key)).toBe(r8d1737Of(key)!.level)
    const hit = Object.keys(R8D1737).find((k) => r8d1737Level(k) >= 2)!
    expect(isR8D1737(hit)).toBe(true)
    expect(isR8D1737('nope')).toBe(false)
  })

  it('r8d1737Line 含文字', () => {
    const key = Object.keys(R8D1737)[0]
    expect(r8d1737Line(key)).toContain(r8d1737Of(key)!.text)
  })
})
