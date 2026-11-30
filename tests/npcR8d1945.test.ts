import { describe, it, expect } from 'vitest'
import { R8D1945, r8d1945Of, r8d1945Line, r8d1945Level, isR8D1945, r8d1945Ids } from '../shared/social/npcR8d1945'

describe('NPC 警觉怀', () => {
  it('每人都有警觉怀记录', () => {
    for (const key of Object.keys(R8D1945)) {
      const v = r8d1945Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1945Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1945)[0]
    const v = r8d1945Of(key)!
    v.text = '污染'
    expect(r8d1945Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1945Of(bad)).toBeNull()
      expect(r8d1945Line(bad)).toBe('')
      expect(r8d1945Level(bad)).toBe(0)
      expect(isR8D1945(bad)).toBe(false)
    }
  })

  it('r8d1945Ids 与表键一致', () => {
    expect(r8d1945Ids()).toEqual(Object.keys(R8D1945))
  })

  it('r8d1945Level / isR8D1945 一致', () => {
    for (const key of Object.keys(R8D1945)) expect(r8d1945Level(key)).toBe(r8d1945Of(key)!.level)
    const hit = Object.keys(R8D1945).find((k) => r8d1945Level(k) >= 5)!
    expect(isR8D1945(hit)).toBe(true)
    expect(isR8D1945('nope')).toBe(false)
  })

  it('r8d1945Line 含文字', () => {
    const key = Object.keys(R8D1945)[0]
    expect(r8d1945Line(key)).toContain(r8d1945Of(key)!.text)
  })
})
