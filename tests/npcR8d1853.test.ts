import { describe, it, expect } from 'vitest'
import { R8D1853, r8d1853Of, r8d1853Line, r8d1853Level, isR8D1853, r8d1853Ids } from '../shared/social/npcR8d1853'

describe('NPC 刚直格', () => {
  it('每人都有刚直格记录', () => {
    for (const key of Object.keys(R8D1853)) {
      const v = r8d1853Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1853Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1853)[0]
    const v = r8d1853Of(key)!
    v.text = '污染'
    expect(r8d1853Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1853Of(bad)).toBeNull()
      expect(r8d1853Line(bad)).toBe('')
      expect(r8d1853Level(bad)).toBe(0)
      expect(isR8D1853(bad)).toBe(false)
    }
  })

  it('r8d1853Ids 与表键一致', () => {
    expect(r8d1853Ids()).toEqual(Object.keys(R8D1853))
  })

  it('r8d1853Level / isR8D1853 一致', () => {
    for (const key of Object.keys(R8D1853)) expect(r8d1853Level(key)).toBe(r8d1853Of(key)!.level)
    const hit = Object.keys(R8D1853).find((k) => r8d1853Level(k) >= 3)!
    expect(isR8D1853(hit)).toBe(true)
    expect(isR8D1853('nope')).toBe(false)
  })

  it('r8d1853Line 含文字', () => {
    const key = Object.keys(R8D1853)[0]
    expect(r8d1853Line(key)).toContain(r8d1853Of(key)!.text)
  })
})
