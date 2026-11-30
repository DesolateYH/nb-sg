import { describe, it, expect } from 'vitest'
import { R8D2032, r8d2032Of, r8d2032Line, r8d2032Level, isR8D2032, r8d2032Ids } from '../shared/social/npcR8d2032'

describe('NPC 热情风', () => {
  it('每人都有热情风记录', () => {
    for (const key of Object.keys(R8D2032)) {
      const v = r8d2032Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2032Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2032)[0]
    const v = r8d2032Of(key)!
    v.text = '污染'
    expect(r8d2032Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2032Of(bad)).toBeNull()
      expect(r8d2032Line(bad)).toBe('')
      expect(r8d2032Level(bad)).toBe(0)
      expect(isR8D2032(bad)).toBe(false)
    }
  })

  it('r8d2032Ids 与表键一致', () => {
    expect(r8d2032Ids()).toEqual(Object.keys(R8D2032))
  })

  it('r8d2032Level / isR8D2032 一致', () => {
    for (const key of Object.keys(R8D2032)) expect(r8d2032Level(key)).toBe(r8d2032Of(key)!.level)
    const hit = Object.keys(R8D2032).find((k) => r8d2032Level(k) >= 2)!
    expect(isR8D2032(hit)).toBe(true)
    expect(isR8D2032('nope')).toBe(false)
  })

  it('r8d2032Line 含文字', () => {
    const key = Object.keys(R8D2032)[0]
    expect(r8d2032Line(key)).toContain(r8d2032Of(key)!.text)
  })
})
