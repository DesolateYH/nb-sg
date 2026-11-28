import { describe, it, expect } from 'vitest'
import { R8D0144, r8d0144Of, r8d0144Line, r8d0144Level, isR8D0144, r8d0144Ids } from '../shared/social/npcR8d0144'

describe('NPC 小心感', () => {
  it('每人都有小心感记录', () => {
    for (const key of Object.keys(R8D0144)) {
      const v = r8d0144Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0144Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0144)[0]
    const v = r8d0144Of(key)!
    v.text = '污染'
    expect(r8d0144Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0144Of(bad)).toBeNull()
      expect(r8d0144Line(bad)).toBe('')
      expect(r8d0144Level(bad)).toBe(0)
      expect(isR8D0144(bad)).toBe(false)
    }
  })

  it('r8d0144Ids 与表键一致', () => {
    expect(r8d0144Ids()).toEqual(Object.keys(R8D0144))
  })

  it('r8d0144Level / isR8D0144 一致', () => {
    for (const key of Object.keys(R8D0144)) expect(r8d0144Level(key)).toBe(r8d0144Of(key)!.level)
    const hit = Object.keys(R8D0144).find((k) => r8d0144Level(k) >= 4)!
    expect(isR8D0144(hit)).toBe(true)
    expect(isR8D0144('nope')).toBe(false)
  })

  it('r8d0144Line 含文字', () => {
    const key = Object.keys(R8D0144)[0]
    expect(r8d0144Line(key)).toContain(r8d0144Of(key)!.text)
  })
})
