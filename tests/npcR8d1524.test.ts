import { describe, it, expect } from 'vitest'
import { R8D1524, r8d1524Of, r8d1524Line, r8d1524Level, isR8D1524, r8d1524Ids } from '../shared/social/npcR8d1524'

describe('NPC 细心见', () => {
  it('每人都有细心见记录', () => {
    for (const key of Object.keys(R8D1524)) {
      const v = r8d1524Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1524Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1524)[0]
    const v = r8d1524Of(key)!
    v.text = '污染'
    expect(r8d1524Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1524Of(bad)).toBeNull()
      expect(r8d1524Line(bad)).toBe('')
      expect(r8d1524Level(bad)).toBe(0)
      expect(isR8D1524(bad)).toBe(false)
    }
  })

  it('r8d1524Ids 与表键一致', () => {
    expect(r8d1524Ids()).toEqual(Object.keys(R8D1524))
  })

  it('r8d1524Level / isR8D1524 一致', () => {
    for (const key of Object.keys(R8D1524)) expect(r8d1524Level(key)).toBe(r8d1524Of(key)!.level)
    const hit = Object.keys(R8D1524).find((k) => r8d1524Level(k) >= 4)!
    expect(isR8D1524(hit)).toBe(true)
    expect(isR8D1524('nope')).toBe(false)
  })

  it('r8d1524Line 含文字', () => {
    const key = Object.keys(R8D1524)[0]
    expect(r8d1524Line(key)).toContain(r8d1524Of(key)!.text)
  })
})
