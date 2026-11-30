import { describe, it, expect } from 'vitest'
import { R8D2144, r8d2144Of, r8d2144Line, r8d2144Level, isR8D2144, r8d2144Ids } from '../shared/social/npcR8d2144'

describe('NPC 小心姿', () => {
  it('每人都有小心姿记录', () => {
    for (const key of Object.keys(R8D2144)) {
      const v = r8d2144Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2144Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2144)[0]
    const v = r8d2144Of(key)!
    v.text = '污染'
    expect(r8d2144Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2144Of(bad)).toBeNull()
      expect(r8d2144Line(bad)).toBe('')
      expect(r8d2144Level(bad)).toBe(0)
      expect(isR8D2144(bad)).toBe(false)
    }
  })

  it('r8d2144Ids 与表键一致', () => {
    expect(r8d2144Ids()).toEqual(Object.keys(R8D2144))
  })

  it('r8d2144Level / isR8D2144 一致', () => {
    for (const key of Object.keys(R8D2144)) expect(r8d2144Level(key)).toBe(r8d2144Of(key)!.level)
    const hit = Object.keys(R8D2144).find((k) => r8d2144Level(k) >= 4)!
    expect(isR8D2144(hit)).toBe(true)
    expect(isR8D2144('nope')).toBe(false)
  })

  it('r8d2144Line 含文字', () => {
    const key = Object.keys(R8D2144)[0]
    expect(r8d2144Line(key)).toContain(r8d2144Of(key)!.text)
  })
})
