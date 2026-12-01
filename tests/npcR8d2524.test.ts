import { describe, it, expect } from 'vitest'
import { R8D2524, r8d2524Of, r8d2524Line, r8d2524Level, isR8D2524, r8d2524Ids } from '../shared/social/npcR8d2524'

describe('NPC 细心锐', () => {
  it('每人都有细心锐记录', () => {
    for (const key of Object.keys(R8D2524)) {
      const v = r8d2524Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2524Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2524)[0]
    const v = r8d2524Of(key)!
    v.text = '污染'
    expect(r8d2524Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2524Of(bad)).toBeNull()
      expect(r8d2524Line(bad)).toBe('')
      expect(r8d2524Level(bad)).toBe(0)
      expect(isR8D2524(bad)).toBe(false)
    }
  })

  it('r8d2524Ids 与表键一致', () => {
    expect(r8d2524Ids()).toEqual(Object.keys(R8D2524))
  })

  it('r8d2524Level / isR8D2524 一致', () => {
    for (const key of Object.keys(R8D2524)) expect(r8d2524Level(key)).toBe(r8d2524Of(key)!.level)
    const hit = Object.keys(R8D2524).find((k) => r8d2524Level(k) >= 4)!
    expect(isR8D2524(hit)).toBe(true)
    expect(isR8D2524('nope')).toBe(false)
  })

  it('r8d2524Line 含文字', () => {
    const key = Object.keys(R8D2524)[0]
    expect(r8d2524Line(key)).toContain(r8d2524Of(key)!.text)
  })
})
