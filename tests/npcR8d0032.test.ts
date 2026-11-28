import { describe, it, expect } from 'vitest'
import { R8D0032, r8d0032Of, r8d0032Line, r8d0032Level, isR8D0032, r8d0032Ids } from '../shared/social/npcR8d0032'

describe('NPC 热情度', () => {
  it('每人都有热情度记录', () => {
    for (const key of Object.keys(R8D0032)) {
      const v = r8d0032Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0032Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0032)[0]
    const v = r8d0032Of(key)!
    v.text = '污染'
    expect(r8d0032Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0032Of(bad)).toBeNull()
      expect(r8d0032Line(bad)).toBe('')
      expect(r8d0032Level(bad)).toBe(0)
      expect(isR8D0032(bad)).toBe(false)
    }
  })

  it('r8d0032Ids 与表键一致', () => {
    expect(r8d0032Ids()).toEqual(Object.keys(R8D0032))
  })

  it('r8d0032Level / isR8D0032 一致', () => {
    for (const key of Object.keys(R8D0032)) expect(r8d0032Level(key)).toBe(r8d0032Of(key)!.level)
    const hit = Object.keys(R8D0032).find((k) => r8d0032Level(k) >= 2)!
    expect(isR8D0032(hit)).toBe(true)
    expect(isR8D0032('nope')).toBe(false)
  })

  it('r8d0032Line 含文字', () => {
    const key = Object.keys(R8D0032)[0]
    expect(r8d0032Line(key)).toContain(r8d0032Of(key)!.text)
  })
})
