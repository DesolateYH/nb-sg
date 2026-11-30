import { describe, it, expect } from 'vitest'
import { R8D1032, r8d1032Of, r8d1032Line, r8d1032Level, isR8D1032, r8d1032Ids } from '../shared/social/npcR8d1032'

describe('NPC 热情志', () => {
  it('每人都有热情志记录', () => {
    for (const key of Object.keys(R8D1032)) {
      const v = r8d1032Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1032Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1032)[0]
    const v = r8d1032Of(key)!
    v.text = '污染'
    expect(r8d1032Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1032Of(bad)).toBeNull()
      expect(r8d1032Line(bad)).toBe('')
      expect(r8d1032Level(bad)).toBe(0)
      expect(isR8D1032(bad)).toBe(false)
    }
  })

  it('r8d1032Ids 与表键一致', () => {
    expect(r8d1032Ids()).toEqual(Object.keys(R8D1032))
  })

  it('r8d1032Level / isR8D1032 一致', () => {
    for (const key of Object.keys(R8D1032)) expect(r8d1032Level(key)).toBe(r8d1032Of(key)!.level)
    const hit = Object.keys(R8D1032).find((k) => r8d1032Level(k) >= 2)!
    expect(isR8D1032(hit)).toBe(true)
    expect(isR8D1032('nope')).toBe(false)
  })

  it('r8d1032Line 含文字', () => {
    const key = Object.keys(R8D1032)[0]
    expect(r8d1032Line(key)).toContain(r8d1032Of(key)!.text)
  })
})
