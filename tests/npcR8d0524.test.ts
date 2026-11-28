import { describe, it, expect } from 'vitest'
import { R8D0524, r8d0524Of, r8d0524Line, r8d0524Level, isR8D0524, r8d0524Ids } from '../shared/social/npcR8d0524'

describe('NPC 细心神', () => {
  it('每人都有细心神记录', () => {
    for (const key of Object.keys(R8D0524)) {
      const v = r8d0524Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0524Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0524)[0]
    const v = r8d0524Of(key)!
    v.text = '污染'
    expect(r8d0524Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0524Of(bad)).toBeNull()
      expect(r8d0524Line(bad)).toBe('')
      expect(r8d0524Level(bad)).toBe(0)
      expect(isR8D0524(bad)).toBe(false)
    }
  })

  it('r8d0524Ids 与表键一致', () => {
    expect(r8d0524Ids()).toEqual(Object.keys(R8D0524))
  })

  it('r8d0524Level / isR8D0524 一致', () => {
    for (const key of Object.keys(R8D0524)) expect(r8d0524Level(key)).toBe(r8d0524Of(key)!.level)
    const hit = Object.keys(R8D0524).find((k) => r8d0524Level(k) >= 4)!
    expect(isR8D0524(hit)).toBe(true)
    expect(isR8D0524('nope')).toBe(false)
  })

  it('r8d0524Line 含文字', () => {
    const key = Object.keys(R8D0524)[0]
    expect(r8d0524Line(key)).toContain(r8d0524Of(key)!.text)
  })
})
