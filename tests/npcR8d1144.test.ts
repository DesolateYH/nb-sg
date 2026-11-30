import { describe, it, expect } from 'vitest'
import { R8D1144, r8d1144Of, r8d1144Line, r8d1144Level, isR8D1144, r8d1144Ids } from '../shared/social/npcR8d1144'

describe('NPC 小心情', () => {
  it('每人都有小心情记录', () => {
    for (const key of Object.keys(R8D1144)) {
      const v = r8d1144Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1144Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1144)[0]
    const v = r8d1144Of(key)!
    v.text = '污染'
    expect(r8d1144Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1144Of(bad)).toBeNull()
      expect(r8d1144Line(bad)).toBe('')
      expect(r8d1144Level(bad)).toBe(0)
      expect(isR8D1144(bad)).toBe(false)
    }
  })

  it('r8d1144Ids 与表键一致', () => {
    expect(r8d1144Ids()).toEqual(Object.keys(R8D1144))
  })

  it('r8d1144Level / isR8D1144 一致', () => {
    for (const key of Object.keys(R8D1144)) expect(r8d1144Level(key)).toBe(r8d1144Of(key)!.level)
    const hit = Object.keys(R8D1144).find((k) => r8d1144Level(k) >= 4)!
    expect(isR8D1144(hit)).toBe(true)
    expect(isR8D1144('nope')).toBe(false)
  })

  it('r8d1144Line 含文字', () => {
    const key = Object.keys(R8D1144)[0]
    expect(r8d1144Line(key)).toContain(r8d1144Of(key)!.text)
  })
})
